(function(){
  var P={night:[2.16,7],day:[4.32,7],ac:[20,22],dc:[24,60]},F=null,prev=null,mine=T.auto('petrol');
  function calc(v){
    mine(v);
    if(prev&&prev!==v.where){T.set('price',P[v.where][0]);T.set('kw',P[v.where][1]);v.price=P[v.where][0];v.kw=P[v.where][1]}
    prev=v.where;
    var loss=v.where==='dc'?1.06:1.12,need=v.bat*Math.max(0,Math.min(100,v.to)-v.from)/100,grid=need*loss,h=v.kw?grid/v.kw:0,c100=v.use*loss*v.price;
    if(v.to<=v.from){T.show({cap:'Перевірте відсотки',total:'–',rows:[],note:'"Зарядити до" має бути більше, ніж заряд зараз.'});return}
    var m=Math.round(h*60),rows=[['З мережі піде',T.fmt(grid,1)+' кВт·год','З них у батарею '+T.fmt(need,1)],['Час',(m>=60?Math.floor(m/60)+' год ':'')+(m%60)+' хв',v.where==='dc'&&v.to>80?'Після 80% швидкість падає, вийде довше':''],['100 км на електро',T.uah(c100)]];
    var note='';
    if(F){var p100=v.petrol*F.a95;rows.push(['100 км на бензині',T.uah(p100),'А-95 по '+T.fmt(F.a95,2)+' грн']);var d=(p100-c100)*10;note=d>0?'На 1000 км електро дешевше на <b>'+T.uah(d)+'</b>.':'За такої ціни зарядки бензин дешевший на <b>'+T.uah(-d)+'</b> на 1000 км.'}
    T.show({cap:'Ця зарядка',total:T.uah(grid*v.price),rows:rows,note:note});
  }
  var run=T.form(calc);T.fuel().then(function(f){F=f;run()});
})();
