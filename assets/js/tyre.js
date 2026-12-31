(function(){
  function dia(w,h,r){return r*25.4+2*w*h/100}
  function sg(n,d){var q=Math.pow(10,d||0);n=Math.round(n*q)/q;return (n>0?'+':n<0?'−':'')+T.fmt(Math.abs(n),d)}
  // Під час збірки сторінки малюнків немає, потрібна лише таблиця розмірів.
  var W=typeof WHEEL==='undefined'?null:WHEEL,mine={go:false,gi:false},run;
  function rim(k,v){return W.half(v[k+'w']*W.meas(+v[k+'h'])/25.4)}
  function gap(id){var n=T.toNum(T.$('#'+id).value);return n>=0?Math.min(150,n):0}
  // Картка зазору: куди зсунулось колесо і скільки місця лишилось.
  function card(id,move,box){
    var r=Math.round(move),left=Math.round(gap(id)-move),b=T.$(box);
    b.style.setProperty('--c',r>0?W.RED:r<0?W.GRN:'#53617A');
    T.$('.big',b).textContent=W.sg(move)+' мм';
    T.$('p.say',b).textContent=(r===0?'Без змін. ':r>0?'Колесо ближче. ':'Колесо далі. ')+(left>0?'Лишиться '+left+' мм.':'Зачепить.');
    T.$('small',b).textContent=mine[id]?'Від шини штатного колеса':'Це приклад, впишіть свій замір';
    return left;
  }
  function draw(v,ab,rows,note){
    var disc=v.m==='d',q=function(k){return W.geo([+v[k+'w'],+v[k+'h'],+v[k+'r'],disc?+v[k+'j']:rim(k,v),disc?+v[k+'e']:45])},A=q('a'),B=q('b');
    ['#ra','#rb','#cutc'].forEach(function(s){T.$(s).hidden=!disc});T.$('#more').hidden=disc;
    if(disc){
      T.$('#aeo').textContent='ET'+W.fmt(A.e);T.$('#beo').textContent='ET'+W.fmt(B.e);
      var o=B.out-A.out,n=B.inn-A.inn,L=W.lim(B.h).map(function(x){return W.half(x*B.w/25.4)}),lo=card('go',o,'#ro'),li=card('gi',n,'#ri');
      rows.push(['Назовні, до крила',W.sg(o)+' мм','Плюс означає ближче до крила'],['Всередину, до стійки',W.sg(n)+' мм','Плюс означає ближче до стійки'],['Диск під цю шину',W.fmt(L[0],1)+'–'+W.fmt(L[1],1)+'J','Орієнтовно, точно в каталозі шини']);
      if(B.j<L[0])note.push('Диск завузький для цієї шини.');
      if(B.j>L[1])note.push('Диск заширокий для цієї шини.');
      [[o,lo,'go','крило','крила'],[n,li,'gi','стійку','стійки']].forEach(function(x){
        if(mine[x[2]]&&x[1]<=0)note.push('За вашим заміром колесо зачепить '+x[3]+'.');
        else if(Math.round(x[0])>0)note.push('Заміряйте зазор до '+x[4]+': він зменшиться на '+W.fmt(x[0])+' мм.');
      });
    }
    W.show(A,B,{disc:disc,go:gap('go'),gi:gap('gi')});
  }
  if(W){
    var f=T.$('#calc'),url=new URLSearchParams(location.search);
    var sync=function(k){T.$('#i-'+k+'j').value=rim(k,T.read(f))};
    // Змінили шину: ставимо диск, під який вона розрахована.
    f.addEventListener('input',function(e){var x=/^([ab])[wh]$/.exec(e.target.name);if(x)sync(x[1])});
    ['go','gi'].forEach(function(id){T.$('#'+id).addEventListener('input',function(){mine[id]=true;run()})});
    T.$('#more button').addEventListener('click',function(){T.set('m','d');run();T.$('#cutc').scrollIntoView({block:'nearest'})});
  }
  run=T.form(function(v){
    var A=dia(+v.aw,+v.ah,+v.ar),B=dia(+v.bw,+v.bh,+v.br),d=(B-A)/A*100,na=v.aw+'/'+v.ah+' R'+v.ar,nb=v.bw+'/'+v.bh+' R'+v.br,ab=Math.abs(d);
    var side=v.bw*v.bh/100,rows,note;
    if(W){
      rows=[
        ['Діаметр',T.fmt(B)+' мм','Було '+T.fmt(A)+', різниця '+sg(B-A)+' мм'],
        ['Кліренс',sg((B-A)/2)+' мм'],
        ['На спідометрі 100 км/год',T.fmt(100*B/A,1)+' км/год','Реальна швидкість'],
        ['Висота боковини',T.fmt(side)+' мм','Було '+T.fmt(v.aw*v.ah/100)+' мм']];
      note=[ab<=1.5?'Діаметри майже однакові, спідометр майже не збреше.':ab<=3?'Різниця діаметрів у межах допустимих 3%.':'Різниця більша за 3%, такий розмір краще не ставити.'];
      if(side<90)note.push('Боковина низька, бережіть диски на ямах.');
      draw(v,ab,rows,note);
      T.show({cap:na+' проти '+nb,total:sg(d,1)+'%',rows:rows,note:note.join(' ')});
    }
    var L=[];
    for(var r=+v.ar-1;r<=+v.ar+2;r++)for(var up=r-v.ar,w=+v.aw-(up<0?10:up?0:10),wm=+v.aw+(up<0?0:up?up*10+10:20);w<=wm;w+=10)for(var h=30;h<=80;h+=5){if(r<13||w<155||(r==+v.ar&&w==+v.aw&&h==+v.ah))continue;var D=dia(w,h,r),p=(D-A)/A*100,sd=w*h/100;if(Math.abs(p)<=1.5&&sd>=80)L.push([w,h,r,D,p])}
    L.sort(function(a,b){return (Math.abs(a[4])+Math.abs(a[0]-v.aw)*.03)-(Math.abs(b[4])+Math.abs(b[0]-v.aw)*.03)});
    T.$('#altfor').textContent=na;
    T.$('#altrows').innerHTML=L.slice(0,8).map(function(x){return '<tr><td><b>'+x[0]+'/'+x[1]+' R'+x[2]+'</b></td><td class="n">'+T.fmt(x[3])+' мм</td><td class="n">'+sg(x[4],1)+'%</td><td class="n">'+sg((x[3]-A)/2)+' мм</td></tr>'}).join('')||'<tr><td colspan="4">Близьких за діаметром розмірів немає.</td></tr>';
  });
  // Посилання з розміром, але без ширини диска: підбираємо її під шину.
  if(W){['a','b'].forEach(function(k){if((url.has(k+'w')||url.has(k+'h'))&&!url.has(k+'j'))sync(k)});run()}
})();
