(function(){
  var F=null,prev=null,mine=T.auto('use');
  function term(m){
    if(m>120)return 'Понад 10 років';
    m=Math.max(1,Math.ceil(m-1e-9));var y=Math.floor(m/12),r=m%12;
    return (y?y+(y===1?' рік':y<5?' роки':' років'):'')+(y&&r?' ':'')+(r?r+' міс':'');
  }
  function calc(v){
    mine(v);
    if(F&&prev!==v.grade){
      if(prev||!T.$('#i-petrol').dataset.t){v.petrol=Math.round(F[v.grade]*100)/100;T.set('petrol',v.petrol)}
      if(!prev&&!T.$('#i-gas').dataset.t){v.gas=Math.round(F.lpg*100)/100;T.set('gas',v.gas)}
      prev=v.grade;
    }
    var cost=v.inst+v.docs,s=Math.min(100,v.start)/100,k=1+v.more/100;
    // Частину шляху мотор їде на бензині, доки прогріється
    var a=v.use*v.petrol,b=v.use*(1-s)*k*v.gas+a*s,d=a-b,mon=d*v.km/100-v.serv/12;
    if(!(v.use&&v.km&&v.petrol&&v.gas)){T.show({cap:'ГБО окупиться за',total:'–',rows:[],note:'Впишіть витрату, пробіг і ціни.'});return}
    var rows=[['100 км на бензині',T.uah(a)],['100 км на газі',T.uah(b),'Разом із бензином на прогрів'],['Економія на місяць',T.uah(mon),v.serv?'Після витрат на обслуговування':'']];
    var lim='Газ дешевший у дорозі, доки літр коштує менше ніж <b>'+T.uah(v.petrol/k,2)+'</b>.';
    if(mon<=0){T.show({cap:'За таких умов',total:'<small>не окупиться</small>',rows:rows,note:(d>0?'Економії на пальному не вистачає навіть на обслуговування. Перевірте пробіг.':'На газі виходить не дешевше, ніж на бензині.')+'<br>'+lim});return}
    var m=cost/mon;
    rows.push(['Економія на рік',T.uah(mon*12)],['Пробіг до окупності',T.fmt(Math.round(m*v.km/100)*100)+' км'],['Вкладаєте',T.uah(cost),'Встановлення й оформлення']);
    T.show({cap:'ГБО окупиться за',total:term(m),rows:rows,note:lim+(F&&!F.live?'<br>Свіжі ціни зараз недоступні, взято приблизні.':'')});
  }
  var run=T.form(calc);T.fuel().then(function(f){F=f;run()});
})();
