(function(){
  var KEY='fuel_log_v1',TK='fuel_tank',F=null,prev=null,mine=T.auto('use'),items=load(),tanks=loadTank(),edit=null,cur=null,inLitres=false;
  var $=T.$,q=new URLSearchParams(location.search);
  function load(){try{return (JSON.parse(localStorage.getItem(KEY))||[]).map(LOG.clean).filter(Boolean)}catch(e){return []}}
  function loadTank(){try{return JSON.parse(localStorage.getItem(TK))||{}}catch(e){return {}}}
  function tank(){var t=+tanks[cur];return t>=10&&t<=200?t:50}
  function store(){try{localStorage.setItem(KEY,JSON.stringify(items));return true}catch(e){return false}}
  // Лічильник без даних про людину: кожна подія раз на браузер.
  function count(n){try{if(localStorage.getItem('ev_'+n))return;localStorage.setItem('ev_'+n,'1')}catch(e){return}fetch('/api/event',{method:'POST',body:n,keepalive:true}).catch(function(){})}
  var LV={.25:'1/4',.5:'1/2',.75:'3/4',1:'повний'};
  function keepTank(){try{localStorage.setItem(TK,JSON.stringify(tanks))}catch(e){}}
  function own(){return items.filter(function(x){return x.fuel===cur})}
  function r1(n){return Math.round(n*10)/10}
  function day(s){return s.split('-').reverse().join('.')}
  function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}

  function calc(v){
    mine(v);cur=v.fuel;
    if(F&&prev!==v.fuel&&(prev||!$('#i-price').dataset.t)){v.price=Math.round(F[v.fuel]*100)/100;T.set('price',v.price)}
    if(F)prev=v.fuel;
    var tk=$('#l-tank');if(document.activeElement!==tk)tk.value=tank();
    var cons=v.mode==='cons',log=cons&&v.src==='log';
    $('#f-src').hidden=!cons;$('#f-log').hidden=$('#lg').hidden=!log;$('#f-price').hidden=log;
    $('#f-km').hidden=v.mode==='range'||log;$('#f-use').hidden=cons;$('#f-litres').hidden=!cons||log;$('#f-money').hidden=v.mode!=='range';
    var u=v.km?v.litres/v.km*100:NaN;
    $('#f-save').hidden=!cons||log||!(u>=2&&u<=30);
    if(log){journal(v);return}
    if(v.mode==='trip'){var l=v.km*v.use/100;T.show({cap:'Поїздка обійдеться',total:T.uah(l*v.price),rows:[['Потрібно палива',T.fmt(l,1)+' л'],['Один кілометр',T.uah(v.use*v.price/100,2)],['100 км',T.uah(v.use*v.price)],['Туди й назад',T.uah(l*v.price*2)]]})}
    else if(cons)T.show({cap:'Витрата на 100 км',total:T.fmt(u,1)+'\u00a0л',rows:[['Один кілометр',T.uah(u*v.price/100,2)],['100 км',T.uah(u*v.price)],['Витрачено на пальне',T.uah(v.litres*v.price)]]});
    else{var li=v.price?v.money/v.price:NaN;T.show({cap:'Вистачить на',total:T.fmt(v.use?li/v.use*100:NaN)+'\u00a0км',rows:[['Це літрів',T.fmt(li,1)+' л'],['Один кілометр',T.uah(v.use*v.price/100,2)]]})}
  }

  function journal(v){
    var a=LOG.sort(own()),c=LOG.calc(a,tank()),g=c.avg,by={},last=a[a.length-1];
    c.iv.forEach(function(x){by[x.id]=x});
    var p=$('#l-prev');p.hidden=!last||!!edit;if(last)p.textContent='Попередній запис: '+day(last.date)+', '+T.fmt(last.odo)+' км.';
    $('#lg-t').hidden=!a.length;
    $('#lg-rows').innerHTML=a.slice().reverse().map(function(e){
      var x=by[e.id];
var odd=x&&x.odd;
      return '<tr'+(odd?' class="nb"':'')+'><td>'+day(e.date)+'<span class="lks"><button type="button" class="lk" data-edit="'+e.id+'" aria-label="Змінити запис '+day(e.date)+'">Змінити</button><button type="button" class="lk" data-rm="'+e.id+'" aria-label="Видалити запис '+day(e.date)+'">Видалити</button></span></td><td class="n">'+T.fmt(e.odo)+'</td><td class="n">'+T.fmt(e.litres,2)+(e.lvl===1?'':'<small>'+(e.left?'у баку '+T.fmt(e.left,1)+' л':e.lvl?'у баку '+LV[e.lvl]:'')+'</small>')+'</td><td class="n">'+(x&&(x.fine||x.odd)?'<b>'+T.fmt(x.use,1)+'</b>':'–')+'</td></tr>'+(odd?'<tr><td colspan="4" class="odd">Цифра незвична, перевірте пробіг і літри. <button type="button" class="lk" data-ok="'+e.id+'">Усе правильно</button></td></tr>':'');
    }).join('');
    if(g.use===null){
      T.show(a.length?{cap:'Витрата на 100 км',total:c.iv.length?'–':'<small>ще одна заправка</small>',note:c.iv.length?'Цифра вийшла незвична. Перевірте пробіг і літри в таблиці нижче або підтвердьте, що все правильно.':'Перший запис є, від нього почнемо рахувати. Наступного разу впишіть пробіг і літри, і тут буде витрата.'}
        :{cap:'Витрата на 100 км',total:'<small>після 2 заправок</small>',note:'Впишіть першу заправку. Повний бак не потрібен, доливайте як зручно.'});
      return;
    }
    var note='Ця витрата вже стоїть у калькуляторах поїздки'+(cur==='a95'||cur==='a92'?', <a href="/vidstan-mizh-mistamy" style="color:inherit">відстаней</a> і <a href="/zariadka-elektromobilia" style="color:inherit">зарядки</a>.':' і <a href="/vidstan-mizh-mistamy" style="color:inherit">відстаней</a>.'),m=T.mine();
    if(!m||m.src!=='log'||m.fuel!==cur)note='';
    if(c.diff!==null&&Math.abs(c.diff)>=.1)note='Останній відрізок на <b>'+T.fmt(Math.abs(c.diff)*100)+'%</b> '+(c.diff>0?'більше':'менше')+' за попередню середню '+T.fmt(c.was,1)+' л.'+(c.diff>0?' Взимку і в місті так буває.':'')+(note?' '+note:'');
    if(!g.ready)note=g.err>1?'Поки що приблизно. Ще '+T.fmt(g.left)+' км, і цифра стане в інші калькулятори.':'';
    var rows=[];
    if(g.err>=.1)rows.push(['Точність','±'+T.fmt(g.err,1)+' л','Що довший журнал, то точніше']);
    if(c.last&&g.n>1)rows.push(['Останній відрізок',T.fmt(c.last.use,1)+' л','За '+T.fmt(c.last.km)+' км']);
    T.show({cap:'Ваша середня витрата',total:(g.ready?'':'≈\u00a0')+T.fmt(g.use,1)+'\u00a0л',rows:rows.concat([['Один кілометр',T.uah(g.use*v.price/100,2)],['100 км',T.uah(g.use*v.price)],['У розрахунку',T.fmt(g.km)+' км','Заправок: '+g.n]]),note:note,
      q:new URLSearchParams({mode:'cons',src:'one',fuel:cur,price:String(v.price).replace('.',','),km:g.km,litres:String(Math.round(g.litres*100)/100).replace('.',',')}).toString()});
  }

  // Після кожної зміни журналу оновлюємо витрату для інших калькуляторів.
  function changed(){
    var ok=store(),g=LOG.calc(own(),tank()).avg,m=T.mine();
    if(g.ready)T.setMine({use:r1(g.use),fuel:cur,src:'log'});
    else if(m&&m.src==='log'&&m.fuel===cur)T.setMine(null);
    if(!ok)say('Браузер не дозволив зберегти журнал. Завантажте його файлом, інакше записи зникнуть.');
    run();
  }
  function say(t){$('#lg-msg').textContent=t}
  function fail(t,el){var e=$('#l-err');e.textContent=t;e.hidden=!t;if(el)el.focus()}
  function blank(e){
    edit=e?e.id:null;fail('');
    var p=e||LOG.sort(cur?own():items).pop()||{};T.set('lv',p.lvl||0);unit(!!p.left);$('#l-more').open=!!(p.lvl||p.left||e);$('#l-left').value=e&&e.left?String(e.left).replace('.',','):'';
    $('#l-date').value=e?e.date:today();$('#l-date').max=today();$('#l-odo').value=e?e.odo:'';$('#l-litres').value=e?String(e.litres).replace('.',','):'';
    $('#l-missed').checked=e?e.missed:false;
    $('#l-add').textContent=e?'Зберегти зміни':'Додати заправку';$('#l-cancel').hidden=!e;
  }
  // Рівень після заправки: за стрілкою або в літрах. Форма пам'ятає, як вписували востаннє.
  function unit(on){
    inLitres=on;$('#f-left').hidden=!on;$('#f-tank').hidden=$('#f-lv').hidden=on;
    $('#l-unit').textContent=on?'Краще за стрілкою: 1/4, 1/2, 3/4':'Краще в літрах';
  }
  function add(){
    var d=$('#l-date'),o=$('#l-odo'),l=$('#l-litres'),odo=Math.round(T.toNum(o.value)),li=T.toNum(l.value);
    if(!d.value||d.value>today()){$('#l-more').open=true;return fail('Вкажіть дату, не пізнішу за сьогодні.',d)}
    if(!(odo>0&&odo<1e7))return fail('Впишіть пробіг з одометра, у кілометрах.',o);
    if(!(li>=1&&li<=200))return fail('Літрів має бути від 1 до 200.',l);
    var lv=+$('[name=lv]:checked').value,lf=inLitres&&$('#l-left').value.trim()?T.toNum($('#l-left').value):null;
    if(lf!==null){
      if(!(lf>=1&&lf<=200))return fail('Літрів у баку має бути від 1 до 200.',$('#l-left'));
      if(lf<li*.95)return fail('Не сходиться: залито '+T.fmt(li,1)+' л, а в баку після цього лише '+T.fmt(lf,1)+' л.',$('#l-left'));
    }else if(!inLitres&&lv&&li>lv*tank()*1.15)return fail('Не сходиться: у баку на '+tank()+' л після заправки '+(lv===1?'повний бак':LV[lv])+', а залито '+T.fmt(li,1)+' л. Перевірте рівень або об\'єм бака.',l);
    var e=LOG.clean({id:edit||'',date:d.value,odo:odo,litres:li,lvl:inLitres?null:lv||null,left:lf,missed:$('#l-missed').checked,fuel:cur}),bad=LOG.check(e,own());
    // Дата схована, тому менший пробіг за сьогодні це описка або давніша заправка.
    if(!edit&&!bad)own().forEach(function(x){if(x.date===e.date&&x.odo>e.odo)bad='Пробіг менший, ніж у попередньому записі: '+T.fmt(x.odo)+' км. Якщо це давніша заправка, змініть дату.'});
    if(bad){$('#l-more').open=true;return fail(bad,o)}
    items=items.filter(function(x){return x.id!==e.id}).concat(e);
    if(!edit){var n=items.length;T.track('fuel_log_add');count('log_first');if(n>=2)count('log_second');if(n>=5)count('log_fifth')}
    blank();changed();
  }

  function toLog(){if(location.hash!=='#zhurnal')return;T.set('mode','cons');T.set('src','log');run();$('#calc').scrollIntoView()}

  // Чуже посилання з цифрами відкриваємо на розрахунку, а не на своєму журналі.
  if(items.length&&!q.has('km'))T.set('src','log');
  blank();
  var run=T.form(calc);T.fuel().then(function(f){F=f;run()});
  toLog();addEventListener('hashchange',toLog);
  T.$$('[name=fuel]').forEach(function(e){e.addEventListener('change',function(){if(edit)blank()})});
  document.addEventListener('click',function(e){var a=e.target.closest('a[href$="#zhurnal"]');if(a&&location.hash==='#zhurnal'&&a.pathname===location.pathname){e.preventDefault();toLog()}});
  $('#calc').addEventListener('submit',function(){if(!$('#f-log').hidden)add()});
  $('#l-tank').addEventListener('change',function(){var t=Math.round(T.toNum(this.value));if(t>=10&&t<=200){tanks[cur]=t;keepTank();fail('')}else fail('Об\'єм бака має бути від 10 до 200 л.');this.value=tank();if(own().length)changed()});
  $('#l-unit').addEventListener('click',function(){unit(!inLitres);fail('')});
  $('#l-cancel').addEventListener('click',function(){blank();run()});
  $('#save').addEventListener('click',function(){
    var v=T.read($('#calc')),u=r1(v.litres/v.km*100);
    T.setMine({use:u,fuel:v.fuel,src:'tank'});count('fuel_saved');T.track('fuel_save');run();
    $('#save-h').textContent='Збережено '+T.fmt(u,1)+' л. Тепер її не треба вводити щоразу.';
  });
  $('#lg-rows').addEventListener('click',function(e){
    var b=e.target.closest('button'),id;if(!b)return;
    var f=function(k){return items.filter(function(x){return x.id===k})[0]};
    if(id=b.dataset.ok){f(id).ok=true;changed()}
    else if(id=b.dataset.edit){blank(f(id));run();$('#f-log').scrollIntoView({block:'center'});$('#l-odo').focus()}
    else if((id=b.dataset.rm)&&confirm('Видалити запис за '+day(f(id).date)+'?')){items=items.filter(function(x){return x.id!==id});if(edit===id)blank();changed()}
  });
  $('#lg-out').addEventListener('click',function(){
    if(!items.length)return say('Журнал порожній, завантажувати нічого.');
    var a=document.createElement('a');a.href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify({v:2,tank:tanks,items:items},null,1));a.download='zhurnal-zapravok-'+today()+'.json';a.click();say('Файл завантажено.');
  });
  $('#lg-in').addEventListener('click',function(){$('#lg-file').click()});
  $('#lg-file').addEventListener('change',function(){
    var inp=this,f=inp.files[0];if(!f)return;
    f.text().then(function(t){
      var file=JSON.parse(t),got=file.items.map(LOG.clean).filter(Boolean);if(!got.length)throw 0;
      if(items.length&&!confirm('Замінити поточний журнал записами з файлу ('+got.length+')?'))return;
      items=got;if(file.tank){['a95','a92','dt','lpg'].forEach(function(k){if(+file.tank[k]>=10&&+file.tank[k]<=200)tanks[k]=+file.tank[k]});keepTank()}
      var fuels=got.map(function(x){return x.fuel});if(fuels.indexOf(cur)<0){T.set('fuel',LOG.sort(got).pop().fuel);cur=T.read($('#calc')).fuel}
      blank();changed();say('Відновлено записів: '+got.length+'.');
    }).catch(function(){say('Не вдалося прочитати файл. Потрібен той, що завантажили з цього журналу.')}).then(function(){inp.value=''});
  });
  $('#lg-del').addEventListener('click',function(){
    if(!confirm('Видалити всі заправки і збережену витрату з цього браузера?'))return;
    items=[];tanks={};try{localStorage.removeItem(KEY);localStorage.removeItem(TK)}catch(e){}
    T.setMine(null);blank();run();say('Журнал і збережену витрату видалено.');
  });
})();
