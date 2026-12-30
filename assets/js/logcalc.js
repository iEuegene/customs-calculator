// Розрахунок журналу заправок. Окремо від сторінки, щоб перевіряти тестом: node _src/test-log.mjs
(function(g){
  function sort(a){return a.slice().sort(function(x,y){return x.date<y.date?-1:x.date>y.date?1:x.odo-y.odo})}
  // Повний бак не потрібен. Витрачене = залите + різниця рівнів × об'єм бака. Рівень людина дає за стрілкою (похибка 1/8 бака) або в літрах (3 л),
  // тому на коротких відрізках цифра груба, а в сумі за багато кілометрів похибка лишається тільки на краях.
  var LVL=[.25,.5,.75,1],READY=1,WINDOW=1500;
  function has(e){return e.left||e.lvl}
  function inTank(e,tank){return e.left||e.lvl*tank}
  function miss(e,tank){return e.left?3:e.lvl===1?0:tank/8}
  function err(a,b,km){return Math.max(a,b)/km*100}
  function calc(items,tank){
    var from=null,sum=0,iv=[];
    sort(items).forEach(function(e){
      if(e.missed){from=null;sum=0}
      if(from===null){if(has(e)){from=e;sum=0}return}
      sum+=e.litres;
      if(!has(e))return;
      var km=e.odo-from.odo,l=sum+inTank(from,tank)-inTank(e,tank),use=l/km*100,a=miss(from,tank),b=miss(e,tank),er=err(a,b,km),slack=er*2;
      iv.push({id:e.id,km:km,litres:l,use:use,a:a,b:b,fine:er<=READY,odd:!e.ok&&(use+slack<2||use-slack>30)});
      from=e;sum=0;
    });
    var good=iv.filter(function(x){return !x.odd});
    function mean(a){var l=0,k=0;a.forEach(function(x){l+=x.litres;k+=x.km});return {litres:l,km:k,n:a.length,use:k?l/k*100:null}}
    // Середня за останні 1500 км або за весь журнал, якщо він коротший.
    var w=[],k=0;for(var i=good.length-1;i>=0&&k<WINDOW;i--){w.unshift(good[i]);k+=good[i].km}
    var avg=mean(w);
    avg.err=w.length?err(w[0].a,w[w.length-1].b,avg.km):null;
    avg.ready=w.length>0&&avg.err<=READY&&avg.use>=2&&avg.use<=30;
    avg.left=w.length?Math.max(0,Math.ceil(Math.max(w[0].a,w[w.length-1].b)*100/READY-avg.km)):null;
    var fine=good.filter(function(x){return x.fine}),last=fine[fine.length-1]||null,diff=null,was=null;
    if(fine.length>2){was=mean(fine.slice(-6,-1)).use;diff=last.use/was-1;if(Math.abs(last.use-was)<=err(last.a,last.b,last.km))diff=null}
    return {iv:iv,avg:avg,last:last,was:was,diff:diff};
  }
  // Пробіг має рости разом із датою. Повертає текст помилки або ''.
  function check(e,items){
    var bad='';
    items.forEach(function(x){
      if(x.id===e.id||bad)return;
      if(x.odo===e.odo)bad='Запис із пробігом '+x.odo+' км уже є.';
      else if(x.date<e.date&&x.odo>e.odo)bad='Пробіг менший, ніж у попередньому записі: '+x.odo+' км.';
      else if(x.date>e.date&&x.odo<e.odo)bad='Пробіг більший, ніж у пізнішому записі: '+x.odo+' км.';
    });
    return bad;
  }
  // Запис із файлу чи пам'яті: лише відомі поля з правильними значеннями.
  function clean(x){
    if(!x||!/^\d{4}-\d\d-\d\d$/.test(x.date)||isNaN(Date.parse(x.date))||!(x.odo>0&&x.odo<1e7)||!(x.litres>=1&&x.litres<=200)||['a95','a92','dt','lpg'].indexOf(x.fuel)<0)return null;
    return {id:/^[a-z0-9]{1,24}$/.test(x.id)?x.id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),date:x.date,odo:Math.round(x.odo),litres:+x.litres,left:x.left>=1&&x.left<=200?+x.left:null,lvl:x.left>=1&&x.left<=200?null:LVL.indexOf(x.lvl)>=0?x.lvl:x.full?1:null,missed:!!x.missed,ok:!!x.ok,fuel:x.fuel};
  }
  g.LOG={sort:sort,calc:calc,check:check,clean:clean};
})(typeof window==='undefined'?globalThis:window);
