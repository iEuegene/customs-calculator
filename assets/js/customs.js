(function(){
  var R=null,PM={2026:3328,2027:3691},PL=2027; // PL: останній рік, для якого відомий прожитковий мінімум
  // Роки розмитнення: поточний і наступний
  var now=new Date().getFullYear(),s=T.$('#i-cy');
  s.innerHTML=[now,now+1].map(function(y){return '<option>'+y+'</option>'}).join('');
  function pay(v,y){
    var rate=R[v.cur],eur=R.EUR,cost=v.cost*rate,ev=v.fuel==='electro';
    var k=Math.max(1,Math.min(15,y-v.year-1)),f=v.fuel==='hybrid'?v.hsub:v.fuel;
    var base=f==='diesel'?(v.volume<=3500?75:150):(v.volume<=3000?50:100);
    var ex=(ev?v.battery:base*v.volume/1000*k)*eur;           // акциз завжди в євро
    var duty=ev||v.origin==='eu'?0:cost*.1,vat=(cost+duty+ex)*.2;
    var pm=PM[y]||PM[PL],p=ev?0:cost*(cost<=165*pm?.03:cost<=290*pm?.04:.05);
    return {cost:cost,k:k,base:base,ex:ex,duty:duty,vat:vat,pen:p,rate:ev?0:p/cost,sum:duty+ex+vat+p,
      dep:!ev&&v.origin==='eu'?cost*.12:0}; // мито 10% і ПДВ на нього: за вживане авто з EUR.1 платять одразу, повертають після перевірки (ст. 281 МКУ)
  }
  // --- Зворотний розрахунок: найбільша ціна авто, з якою всі витрати вкладаються в бюджет
  var SG={EUR:'€',USD:'$',PLN:'zł'};
  function mix(v,o){var r={},k;for(k in v)r[k]=v[k];for(k in o)r[k]=o[k];return r}
  function spend(v,y,price){
    var r=pay(mix(v,{cost:price+v.ship}),y);r.price=price;r.all=price+v.ship+v.etc+r.sum/R[v.cur];return r;
  }
  function fit(v,y){
    var lo=0,hi=v.bud,m,i;if(spend(v,y,0).all>=v.bud)return null;
    for(i=0;i<50;i++){m=(lo+hi)/2;if(spend(v,y,m).all<=v.bud)lo=m;else hi=m}
    return spend(v,y,Math.floor(lo+1e-6));
  }
  function rateNote(v){return (R.live?'Курс НБУ на '+R.date:'Курс НБУ зараз недоступний, взято приблизний')+': '+(v.cur==='EUR'?'':T.fmt(R[v.cur],2)+' грн за '+v.cur+', ')+T.fmt(R.EUR,2)+' грн за EUR.'}
  // Пороги пенсійного збору на рік y ще не відомі: кажемо, що рахуємо за старими
  function penNote(y){return y>PL?'Порогів пенсійного збору на '+y+' рік ще немає, для нього взято пороги '+PL+'-го.<br>':''}
  function grid(v,y){
    var E=[['Бензин 1.6','petrol',1600],['Бензин 2.0','petrol',2000],['Дизель 2.0','diesel',2000],['Дизель 3.0','diesel',3000]],Y=[3,5,8,12].map(function(a){return y-a});
    function cell(o){var r=fit(mix(v,o),y);return r&&r.price>=100?T.fmt(Math.floor(r.price/10)*10):'–'}
    function tab(t,or){
      return '<div><h3>'+t+'</h3><div class="tw"><table><thead><tr><th>Двигун</th>'+Y.map(function(a){return '<th class="n">'+a+'</th>'}).join('')+'</tr></thead><tbody>'+
        E.map(function(e){return '<tr><td>'+e[0]+'</td>'+Y.map(function(a){return '<td class="n">'+cell({fuel:e[1],volume:e[2],year:a,origin:or})+'</td>'}).join('')+'</tr>'}).join('')+
        '<tr><td>Електро</td><td class="n" colspan="4">'+cell({fuel:'electro',battery:60,origin:or})+', рік не впливає</td></tr></tbody></table></div></div>';
    }
    T.$('#bt').innerHTML='<h2>На яке авто вистачить '+T.fmt(v.bud)+' '+SG[v.cur]+'</h2><p>Найвища ціна авто в '+SG[v.cur]+' за роком випуску, якщо оформити у '+y+' році. Решта бюджету піде на платежі'+(v.ship+v.etc?', доставку й інші витрати':'')+'. Для електро взято батарею 60 кВт·год.</p><div class="bt-g">'+tab('Зібране в ЄС, є EUR.1','eu')+tab('Зібране у США чи Азії або без EUR.1','other')+'</div>';
  }
  function budget(v,y,ev){
    var c=SG[v.cur],q=R[v.cur],r=fit(v,y),m=function(n){return T.fmt(n)+' '+c};
    if(v.bud)grid(v,y);else T.$('#bt').hidden=true;
    if(!r){T.show({cap:'Бюджету не вистачить',total:'–',rows:[],note:v.bud?'Самі платежі й витрати за таке авто більші за '+m(v.bud)+'. Спробуйте менший двигун або новіший рік.':'Впишіть суму, яку готові витратити на все.'});return}
    var note='';
    if(!ev&&y===now){var n=fit(v,now+1),d=n?r.price-n.price:0;if(Math.abs(d)>=1)note='Якщо оформити у '+(now+1)+' році, на авто лишиться на <b>'+m(Math.abs(d))+(d>0?' менше':' більше')+'</b>.<br>'+penNote(now+1)}
    if(!ev)note+=penNote(y);
    if(v.bud-r.all>v.bud*.004)note+='Ще '+m(v.bud-r.all)+' лишається: дорожче авто потрапляє під вищу ставку пенсійного збору і вже не вкладається.<br>';
    if(r.dep)note+='Спершу на митниці знадобиться ще <b>'+m(r.dep/q)+'</b>: мито 10% за вживане авто з ЄС <a href="#eur1">повертають після перевірки EUR.1</a>.<br>';
    if(!v.ship&&!v.etc)note+='Доставку й брокера не враховано, впишіть їх у форму.<br>';
    var rows=[['Мито',m(r.duty/q),r.duty?'10%':'0%'],['Акциз',m(r.ex/q),ev?T.fmt(v.battery,1)+' кВт·год × 1 €':r.base+' € × '+T.fmt(v.volume/1000,2)+' л × '+r.k],['ПДВ',m(r.vat/q),'20%'],['Пенсійний збір',m(r.pen/q),ev?'Електромобілі звільнені':T.fmt(r.rate*100)+'% при реєстрації']];
    if(v.ship+v.etc)rows.push(['Доставка, брокер та інше',m(v.ship+v.etc)]);
    rows.push(['Разом з авто',m(r.all)]);
    T.show({cap:'Ціна авто до',total:m(r.price),rows:rows,note:note+rateNote(v)});
  }
  function calc(v){
    var ev=v.fuel==='electro',hy=v.fuel==='hybrid',bm=v.m==='budget';
    T.$('#f-cost').hidden=bm;['#f-bud','#f-etc','#bt'].forEach(function(x){T.$(x).hidden=!bm});
    // У бюджетній вкладці сума стоїть першою, у звичайній після двигуна і років
    var row=T.$('#f-cost').parentNode,at=T.$(bm?'.tabs':'#f-years');if(at.nextElementSibling!==row)at.after(row);
    T.$('#f-hsub').hidden=!hy;T.$('#f-volume').hidden=ev;T.$('#f-battery').hidden=!ev;T.$('#f-years').hidden=ev;
    if(!R)return;
    var y=+v.cy||now;
    if(!ev&&(v.year<1950||v.year>y)){T.$('#bt').hidden=true;T.show({cap:'Перевірте рік випуску',total:'–',rows:[],note:'Рік випуску має бути не пізніший за рік розмитнення.'});return}
    if(bm){budget(v,y,ev);return}
    var w=mix(v,{cost:v.cost+v.ship}),r=pay(w,y),note='',sh=v.ship>0; // доставка входить у митну вартість
    if(!ev&&y===now){
      var n=pay(w,now+1).sum-r.sum;
      if(Math.abs(n)>=1)note='Якщо оформити у '+(now+1)+' році, вийде на <b>'+T.uah(Math.abs(n))+(n>0?' дорожче':' дешевше')+'</b>.<br>'+penNote(now+1);
    }
    if(!ev)note+=penNote(y);
    note+=rateNote(v);
    if(r.dep)note='За вживане авто з ЄС мито 10% спершу платять, а після підтвердження EUR.1 <a href="#eur1">повертають</a>. Це <b>'+T.uah(r.dep)+'</b> разом із ПДВ на мито.<br>'+note;
    var rows=[
      ['Мито',T.uah(r.duty),r.duty?(sh?'10% від ціни й доставки':'10% від ціни'):r.dep?'0% після перевірки EUR.1':'0%'],
      ['Акциз',T.uah(r.ex),ev?T.fmt(v.battery,1)+' кВт·год × 1 €':r.base+' € × '+T.fmt(v.volume/1000,2)+' л × '+r.k],
      ['ПДВ',T.uah(r.vat),sh?'20% від ціни, доставки, мита й акцизу':'20% від ціни, мита й акцизу'],
      ['Пенсійний збір',T.uah(r.pen),ev?'Електромобілі звільнені':T.fmt(r.rate*100)+'% при реєстрації'],
      [sh?'Авто з доставкою й платежами':'Авто з платежами',T.uah(r.cost+r.sum)]
    ];
    if(r.dep)rows.push(['Спершу на митниці',T.uah(r.sum-r.pen+r.dep),'З митом 10%, до перевірки EUR.1']);
    T.show({cap:'Усі платежі',total:T.uah(r.sum),note:note,rows:rows});
  }
  var run=T.form(calc);
  T.rates().then(function(m){R=m;run()});
})();
