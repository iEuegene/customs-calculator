(function(){
  var R=null,PM={2026:3328,2027:3691};
  // Роки розмитнення: поточний і наступний
  var now=new Date().getFullYear(),s=T.$('#i-cy');
  s.innerHTML=[now,now+1].map(function(y){return '<option>'+y+'</option>'}).join('');
  function pay(v,y){
    var rate=R[v.cur],eur=R.EUR,cost=v.cost*rate,ev=v.fuel==='electro';
    var k=Math.max(1,Math.min(15,y-v.year-1)),f=v.fuel==='hybrid'?v.hsub:v.fuel;
    var base=f==='diesel'?(v.volume<=3500?75:150):(v.volume<=3000?50:100);
    var ex=(ev?v.battery:base*v.volume/1000*k)*eur;           // акциз завжди в євро
    var duty=ev||v.origin==='eu'?0:cost*.1,vat=(cost+duty+ex)*.2;
    var pm=PM[y]||PM[2027],p=ev?0:cost*(cost<=165*pm?.03:cost<=290*pm?.04:.05);
    return {cost:cost,k:k,base:base,ex:ex,duty:duty,vat:vat,pen:p,rate:ev?0:p/cost,sum:duty+ex+vat+p};
  }
  function calc(v){
    var ev=v.fuel==='electro',hy=v.fuel==='hybrid';
    T.$('#f-hsub').hidden=!hy;T.$('#f-volume').hidden=ev;T.$('#f-battery').hidden=!ev;T.$('#f-years').hidden=ev;
    if(!R)return;
    var y=+v.cy||now;
    if(!ev&&(v.year<1950||v.year>y)){T.show({cap:'Перевірте рік випуску',total:'–',rows:[],note:'Рік випуску має бути не пізніший за рік розмитнення.'});return}
    var r=pay(v,y),note='';
    if(!ev&&y===now){
      var n=pay(v,now+1).sum-r.sum;
      if(Math.abs(n)>=1)note='Якщо оформити у '+(now+1)+' році, вийде на <b>'+T.uah(Math.abs(n))+(n>0?' дорожче':' дешевше')+'</b>.';
    }
    note+=(note?'<br>':'')+(R.live?'Курс НБУ на '+R.date:'Курс НБУ зараз недоступний, взято приблизний')+': '+(v.cur==='EUR'?'':T.fmt(R[v.cur],2)+' грн за '+v.cur+', ')+T.fmt(R.EUR,2)+' грн за EUR.';
    T.show({cap:'Усі платежі',total:T.uah(r.sum),note:note,rows:[
      ['Мито',T.uah(r.duty),r.duty?'10% від ціни':'0%'],
      ['Акциз',T.uah(r.ex),ev?T.fmt(v.battery,1)+' кВт·год × 1 €':r.base+' € × '+T.fmt(v.volume/1000,2)+' л × '+r.k],
      ['ПДВ',T.uah(r.vat),'20% від ціни, мита й акцизу'],
      ['Пенсійний збір',T.uah(r.pen),ev?'Електромобілі звільнені':T.fmt(r.rate*100)+'% при реєстрації'],
      ['Авто з платежами',T.uah(r.cost+r.sum)]
    ]});
  }
  var run=T.form(calc);
  T.rates().then(function(m){R=m;run()});
})();
