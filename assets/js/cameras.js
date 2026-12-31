(function(){
  var D=[],M=[],F=[],map,ink,far=null,q=T.$('#q'),r=T.$('#r'),list=T.$('#list'),near=T.$('#near'),me=null;
  function where(c){return (c[4]?c[4]+(c[5]?', '+c[5].replace(/\s/g,'')+' км. ':' '):'')+c[6]}
  function pop(m,c){return m.bindPopup('<b>'+c[2]+' км/год</b><br>'+T.esc(where(c))+'<br>'+T.esc(c[3]))}
  // Здалеку камери малюємо крапками на одному canvas, зблизька ставимо знаки, і лише ті, що в кадрі.
  function draw(){
    var f=map.getZoom()<9,b=map.getBounds().pad(.3);
    if(f!==far){far=f;M.forEach(function(m){if(m.dot)m.dot.remove();if(m.pin)m.pin.remove()})}
    M.forEach(function(m){
      var c=m.c,on=F.indexOf(c)>-1;
      if(f){
        if(on){if(!m.dot)m.dot=pop(L.circleMarker([c[0],c[1]],{renderer:ink,radius:5,color:'#C9202E',weight:3,fillColor:'#fff',fillOpacity:1}),c);m.dot.addTo(map)}
        else if(m.dot)m.dot.remove();
      }else if(on&&b.contains([c[0],c[1]])){
        if(!m.pin)m.pin=pop(L.marker([c[0],c[1]],{title:where(c)+', '+c[2]+' км/год',alt:where(c),icon:L.divIcon({className:'lim pin',html:c[2],iconSize:[28,28]})}),c);
        m.pin.addTo(map);
      }else if(m.pin&&!(on&&m.pin.isPopupOpen()))m.pin.remove();
    });
  }
  function show(a,km){
    list.hidden=!a.length;
    list.innerHTML=a.slice(0,30).map(function(c){return '<li><span class="lim big">'+c[2]+'</span><span>'+T.esc(where(c))+'<small>'+T.esc(c[3])+'</small></span>'+(km?'<em>'+T.fmt(c.km,c.km<10?1:0)+' км</em>':'')+'</li>'}).join('');
  }
  function filter(first){
    var t=q.value.trim().toLowerCase().replace(/^([мнрт])[\s-]?(\d)/,'$1-$2'),g=r.value,on=[];
    D.forEach(function(c){var ok=(!g||c[3]===g)&&(!t||(c[4]+' '+c[6]+' '+c[3]).toLowerCase().indexOf(t)>-1);if(ok)on.push(c)});F=on;draw();
    T.$('#cnt').textContent=on.length;
    if(t||g){show(on);if(on.length)map.fitBounds(on.map(function(c){return [c[0],c[1]]}),{padding:[30,30],maxZoom:14});else{list.hidden=false;list.innerHTML='<li>Камер за цим запитом немає. Спробуйте номер дороги, наприклад М-06.</li>'}}
    else{list.hidden=true;if(first!==true)map.setView([48.9,31.2],6)}
  }
  function km(a,b,c,d){var p=Math.PI/180,x=Math.sin((c-a)*p/2),y=Math.sin((d-b)*p/2);return 12742*Math.asin(Math.sqrt(x*x+Math.cos(a*p)*Math.cos(c*p)*y*y))}
  function events(){
  near.addEventListener('click',function(){
    if(!navigator.geolocation)return;var o=near.lastChild;o.textContent='Шукаємо';
    navigator.geolocation.getCurrentPosition(function(p){
      o.textContent='Поруч зі мною';q.value='';r.value='';filter(true);
      var la=p.coords.latitude,lo=p.coords.longitude;if(me)me.remove();me=L.circleMarker([la,lo],{radius:9,color:'#fff',weight:3,fillColor:'#0B4DA2',fillOpacity:1}).addTo(map);
      var a=D.map(function(c){var x=c.slice();x.km=km(la,lo,c[0],c[1]);return x}).sort(function(a,b){return a.km-b.km}).slice(0,10);
      show(a,true);map.fitBounds([[la,lo]].concat(a.slice(0,5).map(function(c){return [c[0],c[1]]})),{padding:[30,30],maxZoom:14});
    },function(){o.textContent='Поруч зі мною';list.hidden=false;list.innerHTML='<li>Браузер не дав доступу до геолокації. Дозвольте його в налаштуваннях сайту або оберіть регіон.</li>'},{timeout:10000,maximumAge:60000});
  });
  var tm;q.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(filter,250)});r.addEventListener('change',filter);
  }
  function start(d){
    var pre=T.$('#pre');
    D=d.items.filter(function(c){return isFinite(c[0])&&isFinite(c[1])&&isFinite(c[2])}).map(function(c){return [+c[0],+c[1],+c[2]].concat(c.slice(3))});
    var u=d.updated.split('-');T.$('#upd').textContent=u[2]+'.'+u[1]+'.'+u[0];
    map=L.map('map',{scrollWheelZoom:false}).setView([48.9,31.2],6);
    ink=L.canvas({padding:.3,tolerance:8});
    map.on('focus click',function(){map.scrollWheelZoom.enable()});
    function bare(){if(pre){pre.remove();pre=null}}
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).on('load',bare).addTo(map);
    map.on('movestart zoomstart',bare);
    var osm=T.$('#osm');if(osm)osm.remove();
    M=D.map(function(c){return {c:c}});
    filter(true);map.on('moveend',draw);events();
  }
  // Спершу браузер малює картинку-прев'ю з HTML, і лише потім вантажимо Leaflet: так карта не гальмує появу сторінки.
  function file(tag,attr,url){return new Promise(function(ok,no){var e=document.createElement(tag);e[attr]=url;if(tag==='link')e.rel='stylesheet';e.onload=ok;e.onerror=no;document.head.appendChild(e)})}
  var data=T.json('/api/cameras').catch(function(){return T.json('/assets/data/cameras.json')});
  function go(){
    Promise.all([data,file('link','href','/assets/leaflet/leaflet.css'),file('script','src','/assets/leaflet/leaflet.js')]).then(function(x){start(x[0])}).catch(function(e){
      console.error(e);T.$('#msg').insertAdjacentHTML('afterbegin','Карта не завантажилась, оновіть сторінку. Повний перелік камер є нижче. ');
    });
  }
  function painted(){requestAnimationFrame(function(){setTimeout(go,0)})}
  var img=T.$('#pre img');
  // У фоновій вкладці кадри не малюються, тому є запасний таймер.
  var once=false,run=function(){if(!once){once=true;document.hidden?go():painted()}};
  if(!img||img.complete)run();else{img.addEventListener('load',run);img.addEventListener('error',run);setTimeout(run,4000)}
})();
