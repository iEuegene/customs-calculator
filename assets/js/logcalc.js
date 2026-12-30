// Розрахунок журналу заправок. Окремо від сторінки, щоб перевіряти тестом: node _src/test-log.mjs
(function(g){
  function sort(a){return a.slice().sort(function(x,y){return x.date<y.date?-1:x.date>y.date?1:x.odo-y.odo})}
  // Інтервал: від повного бака до наступного повного. Літри першого повного не рахуються.
  function calc(items){
    var from=null,sum=0,iv=[];
    sort(items).forEach(function(e){
      if(e.missed){from=null;sum=0}
      if(from===null){if(e.full){from=e.odo;sum=0}return}
      sum+=e.litres;
      if(!e.full)return;
      var km=e.odo-from,use=sum/km*100;
      iv.push({id:e.id,km:km,litres:sum,use:use,odd:!e.ok&&(km<100||use<2||use>30)});
      from=e.odo;sum=0;
    });
    var good=iv.filter(function(x){return !x.odd});
    function mean(a){var l=0,k=0;a.forEach(function(x){l+=x.litres;k+=x.km});return {litres:l,km:k,n:a.length,use:k?l/k*100:null}}
    var avg=mean(good.slice(-5)),last=good[good.length-1]||null,diff=null,was=null;
    if(good.length>2){was=mean(good.slice(-6,-1)).use;diff=last.use/was-1}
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
    return {id:/^[a-z0-9]{1,24}$/.test(x.id)?x.id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),date:x.date,odo:Math.round(x.odo),litres:+x.litres,full:!!x.full,missed:!!x.missed,ok:!!x.ok,fuel:x.fuel};
  }
  g.LOG={sort:sort,calc:calc,check:check,clean:clean};
})(typeof window==='undefined'?globalThis:window);
