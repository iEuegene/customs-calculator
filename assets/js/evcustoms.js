(function(){
  var R=null,PM={2026:3328,2027:3691},now=new Date().getFullYear();
  function calc(v){
    if(!R)return;
    if(v.year<1990||v.year>now){T.show({cap:'Перевірте рік випуску',total:'–',rows:[],note:'Рік випуску має бути не пізніший за поточний.'});return}
    var cost=v.cost*R[v.cur],base=cost+v.ship*R[v.cur],ex=v.battery*R.EUR,vat=(base+ex)*.2,sum=ex+vat;
    // Бензинове 2.0 за ту саму ціну, оформлення цього року
    var k=Math.max(1,Math.min(15,now-v.year-1)),pex=50*2*k*R.EUR,duty=v.origin==='eu'?0:base*.1,pm=PM[now]||PM[2027];
    var pen=base*(base<=165*pm?.03:base<=290*pm?.04:.05),petrol=duty+pex+(base+duty+pex)*.2+pen,d=petrol-sum;
    T.show({cap:'Усі платежі',total:T.uah(sum),rows:[
      ['Мито',T.uah(0),'0% для електромобілів'],
      ['Акциз',T.uah(ex),T.fmt(v.battery,1)+' кВт·год × 1 €'],
      ['ПДВ',T.uah(vat),'20% від ціни, доставки й акцизу'],
      ['Пенсійний збір',T.uah(0),'Електромобілі звільнені'],
      ['Авто з платежами',T.uah(base+sum)],
      ['Бензинове 2.0, платежі',T.uah(petrol),'Разом із пенсійним збором']
    ],note:'Платежі за електромобіль '+(d>=0?'менші':'більші')+' на <b>'+T.uah(Math.abs(d))+'</b>.<br>'+(R.live?'Курс НБУ на '+R.date:'Курс НБУ зараз недоступний, взято приблизний')+': '+(v.cur==='EUR'?'':T.fmt(R[v.cur],2)+' грн за '+v.cur+', ')+T.fmt(R.EUR,2)+' грн за EUR.'});
  }
  var run=T.form(calc);
  T.rates().then(function(m){R=m;run()});
})();
