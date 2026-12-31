(function(){
  var F=null,U={psi:['PSI','бар',function(x){return x*.0689476}],atm:['PSI','атм',function(x){return x*.068046}],gal:['галонів США','л',function(x){return x*3.785412}],f:['°F','°C',function(x){return (x-32)*5/9}],hp:['hp','кВт',function(x){return x*.7457}],lb:['фунтів','кг',function(x){return x*.453592}],lbft:['lb-ft','Н·м',function(x){return x*1.355818}]};
  function calc(v){
    var k=v.gal==='uk'?282.481:235.215,o=v.v?k/v.v:NaN,l=v.dir==='ml'?o:v.v,rows=[];
    if(F&&isFinite(l))rows.push(['100 км коштують',T.uah(l*F[v.fuel]),'По '+T.fmt(F[v.fuel],2)+' грн за літр']);
    rows.push(v.gal==='uk'?['Те саме у США',T.fmt(235.215/l,1)+' mpg']:['Те саме в Британії',T.fmt(282.481/l,1)+' mpg']);
    var u=U[v.ut];rows.push([T.fmt(v.u,2)+' '+u[0],T.fmt(u[2](v.u),2)+' '+u[1]]);
    if(window.DIAL&&DIAL.psi&&(v.ut==='psi'||v.ut==='atm')&&v.u>0&&v.u<=70)DIAL.psi(v.u);
    T.show({cap:v.dir==='ml'?T.fmt(v.v,1)+' mpg це':T.fmt(v.v,1)+' л на 100 км це',total:v.dir==='ml'?T.fmt(o,1)+'\u00a0л <small>на 100 км</small>':T.fmt(o,1)+'\u00a0mpg',rows:rows});
  }
  var run=T.form(calc);T.fuel().then(function(f){F=f;run()});
})();
