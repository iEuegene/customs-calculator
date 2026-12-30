(function(){
  var D=[],M=[],q=T.$('#q'),r=T.$('#r'),list=T.$('#list'),near=T.$('#near'),me=null;
  var map=L.map('map',{scrollWheelZoom:false}).setView([48.9,31.2],6);
  map.on('focus click',function(){map.scrollWheelZoom.enable()});
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
  function far(){T.$('#map').classList.toggle('far',map.getZoom()<9)}map.on('zoomend',far);far();
  function where(c){return (c[4]?c[4]+(c[5]?', '+c[5].replace(/\s/g,'')+' км. ':' '):'')+c[6]}
  function add(){
    M.forEach(function(m){m.remove()});
    M=D.map(function(c){return L.marker([c[0],c[1]],{title:where(c)+', '+c[2]+' км/год',icon:L.divIcon({className:'lim pin',html:c[2],iconSize:[28,28]})}).bindPopup('<b>'+c[2]+' км/год</b><br>'+T.esc(where(c))+'<br>'+T.esc(c[3]))});
    filter(true);
  }
  function show(a,km){
    list.hidden=!a.length;
    list.innerHTML=a.slice(0,30).map(function(c){return '<li><span class="lim big">'+c[2]+'</span><span>'+T.esc(where(c))+'<small>'+T.esc(c[3])+'</small></span>'+(km?'<em>'+T.fmt(c.km,c.km<10?1:0)+' км</em>':'')+'</li>'}).join('');
  }
  function filter(first){
    var t=q.value.trim().toLowerCase().replace(/^([мнрт])[\s-]?(\d)/,'$1-$2'),g=r.value,on=[];
    D.forEach(function(c,i){var ok=(!g||c[3]===g)&&(!t||(c[4]+' '+c[6]+' '+c[3]).toLowerCase().indexOf(t)>-1);if(ok){M[i].addTo(map);on.push(c)}else M[i].remove()});
    T.$('#cnt').textContent=on.length;
    if(t||g){show(on);if(on.length)map.fitBounds(on.map(function(c){return [c[0],c[1]]}),{padding:[30,30],maxZoom:14});else{list.hidden=false;list.innerHTML='<li>Камер за цим запитом немає. Спробуйте номер дороги, наприклад М-06.</li>'}}
    else{list.hidden=true;if(first!==true)map.setView([48.9,31.2],6)}
  }
  function km(a,b,c,d){var p=Math.PI/180,x=Math.sin((c-a)*p/2),y=Math.sin((d-b)*p/2);return 12742*Math.asin(Math.sqrt(x*x+Math.cos(a*p)*Math.cos(c*p)*y*y))}
  near.addEventListener('click',function(){
    if(!navigator.geolocation)return;var o=near.lastChild;o.textContent='Шукаємо';
    navigator.geolocation.getCurrentPosition(function(p){
      o.textContent='Поруч зі мною';q.value='';r.value='';filter(true);
      var la=p.coords.latitude,lo=p.coords.longitude;if(me)me.remove();me=L.circleMarker([la,lo],{radius:9,color:'#fff',weight:3,fillColor:'#0B4DA2',fillOpacity:1}).addTo(map);
      var a=D.map(function(c){var x=c.slice();x.km=km(la,lo,c[0],c[1]);return x}).sort(function(a,b){return a.km-b.km}).slice(0,10);
      show(a,true);map.fitBounds([[la,lo]].concat(a.slice(0,5).map(function(c){return [c[0],c[1]]})),{padding:[30,30],maxZoom:14});
    },function(){o.textContent='Поруч зі мною';list.hidden=false;list.innerHTML='<li>Браузер не дав доступу до геолокації. Дозвольте його в налаштуваннях сайту або оберіть регіон.</li>'},{timeout:10000,maximumAge:60000});
  });
  function load(d){D=d.items.filter(function(c){return isFinite(c[0])&&isFinite(c[1])&&isFinite(c[2])}).map(function(c){return [+c[0],+c[1],+c[2]].concat(c.slice(3))});var u=d.updated.split('-');T.$('#upd').textContent=u[2]+'.'+u[1]+'.'+u[0];add()}
  T.json('/api/cameras').catch(function(){return T.json('/assets/data/cameras.json')}).then(load);
  var tm;q.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(filter,250)});r.addEventListener('change',filter);
})();
