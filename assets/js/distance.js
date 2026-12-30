(function(){
  var D=null,F=null,prev=null,mine=T.auto('use');
  function calc(v){
    mine(v);
    if(F&&prev!==v.fuel&&(prev||!T.$('#i-price').dataset.t)){v.price=Math.round(F[v.fuel]*100)/100;T.set('price',v.price)}
    if(F)prev=v.fuel;
    if(!D)return;
    if(v.a===v.b){T.show({cap:'Оберіть два різні міста',total:'0\u00a0км',rows:[]});return}
    var n=D.c.length,ix=function(x){return D.c.findIndex(function(c){return c[0]===x})},i=ix(v.a),j=ix(v.b);if(i>j){var t=i;i=j;j=t}
    var k=i*n-i*(i+1)/2+j-i-1,m=v.back?2:1,km=D.d[k]*m,mi=D.t[k]*m,l=km*v.use/100,c=l*v.price,p=Math.max(1,Math.round(v.ppl)||1);
    var eu=D.c[i][1]!==D.c[j][1];
    T.show({cap:v.a+' – '+v.b+(v.back?' і назад':''),total:T.fmt(km)+'\u00a0км',rows:[['У дорозі',Math.floor(mi/60)+' год '+(mi%60)+' хв'],['Пальне',T.uah(c),T.fmt(l,1)+' л по '+T.fmt(v.price,2)+' грн'],['На одну людину',T.uah(c/p),'Людей у авто: '+p]],note:eu?'Маршрут перетинає кордон, час у черзі не враховано.':''});
  }
  var run=T.form(calc);
  T.json('/assets/data/dist.json?v=1').then(function(d){D=d;run()}).catch(function(){T.show({cap:'Немає зв\'язку',total:'–',rows:[],note:'Не вдалося завантажити відстані. Оновіть сторінку.'})});
  T.fuel().then(function(f){F=f;run()});
})();
