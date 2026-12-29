(function(){
  var F=null,prev=null;
  function calc(v){
    if(F&&prev!==v.fuel&&(prev||!T.$('#i-price').dataset.t)){v.price=Math.round(F[v.fuel]*100)/100;T.set('price',v.price)}
    if(F)prev=v.fuel;
    T.$('#f-km').hidden=v.mode==='range';T.$('#f-use').hidden=v.mode==='cons';T.$('#f-litres').hidden=v.mode!=='cons';T.$('#f-money').hidden=v.mode!=='range';
    if(v.mode==='trip'){var l=v.km*v.use/100;T.show({cap:'Поїздка обійдеться',total:T.uah(l*v.price),rows:[['Потрібно палива',T.fmt(l,1)+' л'],['Один кілометр',T.uah(v.use*v.price/100,2)],['100 км',T.uah(v.use*v.price)],['Туди й назад',T.uah(l*v.price*2)]]})}
    else if(v.mode==='cons'){var u=v.km?v.litres/v.km*100:NaN;T.show({cap:'Витрата на 100 км',total:T.fmt(u,1)+'\u00a0л',rows:[['Один кілометр',T.uah(u*v.price/100,2)],['100 км',T.uah(u*v.price)],['Витрачено на пальне',T.uah(v.litres*v.price)]]})}
    else{var li=v.price?v.money/v.price:NaN;T.show({cap:'Вистачить на',total:T.fmt(v.use?li/v.use*100:NaN)+'\u00a0км',rows:[['Це літрів',T.fmt(li,1)+' л'],['Один кілометр',T.uah(v.use*v.price/100,2)]]})}
  }
  var run=T.form(calc);T.fuel().then(function(f){F=f;run()});
})();
