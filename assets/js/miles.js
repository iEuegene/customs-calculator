(function(){var K=1.609344;T.form(function(v){
  var mk=v.dir==='mk',r=mk?v.v*K:v.v/K,f=function(n){return T.fmt(n,n<100?2:n<1000?1:0)};
  var mph=mk?v.v:r;if(window.DIAL&&DIAL.mph&&mph>0&&mph<=140)DIAL.mph(mph);
  var rows=[['Швидкість',f(r)+(mk?' км/год':' mph'),f(v.v)+(mk?' mph':' км/год')]];
  if(v.v>1000)rows.push(['Для оголошення',mk?T.fmt(Math.round(r/1000))+' тис. км':T.fmt(Math.round(r/1000))+' тис. миль','Округлений пробіг']);
  T.show({cap:f(v.v)+(mk?' миль це':' км це'),total:f(r)+'\u00a0'+(mk?'км':'миль'),rows:rows.slice(v.v>300?1:0),note:'1 миля = 1,609 км'});
})})();
