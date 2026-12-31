(function(){
  var R=null;
  // Акциз за підпунктом 215.3.7 Податкового кодексу, віку в формулі немає
  function rate(cc){return cc<=500?.062:cc<=800?.443:.447}
  function calc(v){
    var ev=v.fuel==='electro';
    T.$('#f-volume').hidden=ev;if(!R)return;
    if(!v.cost||(!ev&&!v.volume)){T.show({cap:'Платежі на митниці',total:'–',rows:[],note:'Впишіть ціну'+(ev?'':" і об'єм двигуна")+'.'});return}
    var base=(v.cost+v.ship)*R[v.cur],eu=v.origin==='eu',sh=v.ship>0;
    var exE=ev?22:rate(v.volume)*v.volume,ex=exE*R.EUR,duty=eu?0:base*.1,vat=(base+duty+ex)*.2,sum=duty+ex+vat,dep=eu?base*.12:0;
    var rows=[
      ['Мито',T.uah(duty),eu?'0% за сертифікатом EUR.1':sh?'10% від ціни й доставки':'10% від ціни'],
      ['Акциз',T.uah(ex),ev?'22 € за штуку':T.fmt(rate(v.volume),3)+' € × '+T.fmt(v.volume)+' см³ = '+T.fmt(exE,2)+' €'],
      ['ПДВ',T.uah(vat),sh?'20% від ціни, доставки, мита й акцизу':'20% від ціни, мита й акцизу'],
      ['Пенсійний збір',T.uah(0),'За мотоцикли його не платять'],
      [sh?'Мотоцикл із доставкою й платежами':'Мотоцикл із платежами',T.uah(base+sum)]
    ],note='';
    if(eu){
      rows.push(['Якщо EUR.1 перевіряють',T.uah(sum+dep),'Спершу з митом 10%']);
      note='Поки митниця перевіряє сертифікат, мито 10% платять повністю. Це ще <b>'+T.uah(dep)+'</b> разом із ПДВ, їх <a href="#eur1">повертають після підтвердження</a>.<br>';
    }
    note+=(R.live?'Курс НБУ на '+R.date:'Курс НБУ зараз недоступний, взято приблизний')+': '+(v.cur==='EUR'?'':T.fmt(R[v.cur],2)+' грн за '+v.cur+', ')+T.fmt(R.EUR,2)+' грн за EUR.';
    T.show({cap:'Платежі на митниці',total:T.uah(sum),rows:rows,note:note});
  }
  var run=T.form(calc);
  T.rates().then(function(m){R=m;run()});
})();
