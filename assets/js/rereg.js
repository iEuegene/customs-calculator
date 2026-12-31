(function(){
  var BL=660,PM={2026:3328,2027:3691},DAY=864e5;
  var M=['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
  function ts(s){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m&&+m[1]>1950?Date.UTC(+m[1],m[2]-1,+m[3]):null}
  function iso(t){return new Date(t).toISOString().slice(0,10)}
  function ua(t){var d=new Date(t);return d.getUTCDate()+' '+M[d.getUTCMonth()]+' '+d.getUTCFullYear()}
  function days(n){var a=n%10,b=n%100;return n+' '+(a===1&&b!==11?'день':a>1&&a<5&&(b<12||b>14)?'дні':'днів')}
  var n=new Date(),today=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()),y0=new URLSearchParams(location.search).get('ry');
  // Старі посилання "Поділитись" мали лише рік угоди.
  T.set('sd',iso(y0==='2027'&&n.getFullYear()<2027?Date.UTC(2027,0,1):today));
  function ics(t,sum,desc,id){
    var d=iso(t).replace(/-/g,''),e=iso(t+DAY).replace(/-/g,'');
    return 'data:text/calendar;charset=utf-8,'+encodeURIComponent(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//rozmytnennya.com.ua//UA','BEGIN:VEVENT','UID:'+(id||'183')+'-'+d+'@rozmytnennya.com.ua','DTSTAMP:'+iso(today).replace(/-/g,'')+'T000000Z','DTSTART;VALUE=DATE:'+d,'DTEND;VALUE=DATE:'+e,'SUMMARY:'+(sum||'Авто можна продати без податку'),'DESCRIPTION:'+(desc||'Минуло понад 183 дні від реєстрації. Перший продаж за рік без податку: https://rozmytnennya.com.ua/pereoformlennia-avto'),'END:VEVENT','END:VCALENDAR'].join('\r\n'));
  }
  // Нагадування про кінець автоцивілки: за 14 днів, а якщо лишилось менше, то на завтра
  function polis(v){
    var t=ts(v.os);if(t===null)return '';
    if(t<today)return '<br>Автоцивілка закінчилась <b>'+ua(t)+'</b>. Їздити можна лише з новим полісом.';
    var at=Math.min(t,Math.max(today+DAY,t-14*DAY));
    return '<br>Автоцивілка діє до <b>'+ua(t)+'</b>, новий власник має за 15 днів повідомити страхову. <a href="'+ics(at,'Автоцивілка діє до '+ua(t),'Час оформити новий поліс.','os')+'" download="avtotsyvilka.ics" style="color:inherit">Нагадати в календарі</a>.';
  }
  // Ціну домовляють у доларах, а платежі рахуємо в гривнях за курсом НБУ. До відповіді сервера беремо запасний курс.
  var R=null,FB={USD:45.1,EUR:48.15,UAH:1},SIGN={USD:'$',EUR:'€',UAH:'грн'},cur=null,back=null,qs=new URLSearchParams(location.search);
  var rate=function(c){return c==='UAH'?1:R&&R[c]||FB[c]};
  if(qs.has('price')&&!qs.has('pc'))T.set('pc','UAH'); // старі посилання були в гривнях
  function money(v){
    var c=v.pc,el=T.$('#i-price'),k;
    // Перемкнули валюту: перераховуємо число, щоб ціна авто лишилась та сама. Назад повертаємо те, що ввела людина.
    if(cur!==null&&cur!==c){
      k=back&&back.c===c&&back.to===v.price&&back.tc===cur?back.v:Math.round(v.price*rate(cur)/rate(c));
      back={c:cur,v:v.price,to:k,tc:c};v.price=k;el.value=k;
    }
    cur=c;el.nextElementSibling.textContent=SIGN[c];
    var g=Math.round(v.price*rate(c)),h=T.$('#i-price-h');
    h.textContent=c==='UAH'?(R&&v.price?'Це '+T.fmt(v.price/rate('USD'))+' $ за курсом НБУ.':'Ціна в гривнях.'):'Це '+T.uah(g)+(R&&R.live?' за курсом НБУ '+T.fmt(rate(c),2)+' на '+R.date+'.':' за орієнтовним курсом '+T.fmt(rate(c),2)+'.');
    v.price=g;
  }
  var run=T.form(function(v){
    money(v);
    var first=v.kind==='first',sd=ts(v.sd)||today,rd=ts(v.rd),yr=new Date(sd).getUTCFullYear(),nw=yr>=2027;
    var e=v.cert==='e',bl=e?0:BL;T.$('#f-first').hidden=!first;['#f-sale','#f-plates','#f-own','#f-os'].forEach(function(x){T.$(x).hidden=first});
    T.$('#l-sd').textContent=first?'Дата реєстрації':'Дата продажу';
    if(first){
      var pm=PM[Math.min(2027,Math.max(2026,yr))],k=v.ev?0:v.price<=165*pm?.03:v.price<=290*pm?.04:.05,p=v.price*k;
      T.show({cap:'Платить власник',total:T.uah(p+700+bl),rows:[['Пенсійний збір',T.uah(p),v.ev?'Електромобілі звільнені':T.fmt(k*100)+'% від вартості'],['Послуги сервісного центру',T.uah(700+bl),'Орієнтовно, як за перереєстрацію з номерами']],note:'Митні платежі сюди не входять, їх рахує <a href="/rozmytnennia-avto" style="color:inherit">калькулятор розмитнення</a>.'});
      return;
    }
    var bad=rd!==null&&rd>sd,own=rd===null||bad?null:Math.round((sd-rd)/DAY),free=rd===null?null:rd+184*DAY;
    var fast=nw&&!v.inh&&own!==null&&own<=183;
    // Без дати реєстрації шкала показує приклад: авто зареєстрували 92 дні тому
    if(window.DAYS&&DAYS.update){var r0=rd===null?sd-92*DAY:rd,b0=v.sale==='3'?.23:v.sale==='2'?.1:0,f0=r0+184*DAY,fs=nw&&!v.inh&&sd>=r0&&sd<f0;DAYS.update({rd:r0,sd:sd,free:f0,base:b0,inh:v.inh,bad:bad,fast:fs,price:v.price,tax:v.price*(fs?.23:b0),example:rd===null})}
    var pl=v.plates==='new'?350:0,buy=350+bl+pl,pit=fast||v.sale==='3'?.18:v.sale==='2'?.05:0,w=pit?.05:0,tax=v.price*(pit+w);
    var rows=[['Адміністративна послуга',T.uah(350)],['Бланк свідоцтва',T.uah(bl),e?'Електронне без бланка':'']];
    if(pl)rows.push(['Номерний знак',T.uah(350)]);
    rows.push(['Податок продавця',T.uah(tax),tax?T.fmt(pit*100)+'% ПДФО і 5% військового збору'+(fast&&v.sale!=='3'?', бо у власності лише '+days(own):''):'Перший продаж за рік без податку']);
    var note='',cal=free!==null&&!bad&&!v.inh&&free>today?' <a href="'+ics(free)+'" download="prodazh-avto.ics" style="color:inherit">Додати дату в календар</a>.':'';
    if(bad)note='Дата продажу раніше за дату реєстрації. Перевірте обидві.';
    else if(v.inh)note=tax?'Продавець після податку отримає '+T.uah(v.price-tax)+'.':'Для авто зі спадщини строк володіння не важить.';
    else if(fast&&v.sale!=='3'){
      var less=v.price*(v.sale==='2'?.1:0);
      note='Якщо продати з <b>'+ua(free)+'</b>, податок буде '+(less?T.uah(less):'нульовий')+'. Різниця '+T.uah(tax-less)+'.'+(less?'':cal);
    }
    else if(free!==null&&v.sale==='1'&&!nw)note='До кінця 2026 року перший продаж без податку. З 2027 року це авто можна буде продати без податку '+(free<=Date.UTC(2027,0,1)?'будь-коли, 183 дні вже минуть':'з <b>'+ua(free)+'</b>')+'.'+(free>Date.UTC(2027,0,1)?cal:'');
    else if(free!==null&&v.sale==='1')note='Авто у власності '+days(own)+', правило 183 днів виконане.';
    else if(tax)note='Продавець після податку отримає '+T.uah(v.price-tax)+'.'+(nw&&rd===null&&v.sale==='2'?' Якщо авто у власності менше 183 днів, податок становитиме 23%.':'');
    else note='З 2027 року продаж авто, яке у власності менше 183 днів, оподатковується за ставкою 23%. Вкажіть дату реєстрації, щоб перевірити своє.';
    T.show({cap:'Платить покупець',total:T.uah(buy),rows:rows,note:note+polis(v)});
  });
  T.rates().then(function(r){R=r;run()});
})();
