// Боковина шини з маркуванням для /indeksy-shyn. Малюнок (MARK.svg) збірка вставляє в HTML, тут він оживає. Розшифровка полів у index.js.
(function(){
  var CX=220,CY=330,R=312,BASE=232,VH=236;
  // Ширина символів Overpass 800 у частках кегля: кожен шматок напису стає на свій кут, щоб на нього можна було натиснути.
  var ADV={'0':.663,'1':.409,'2':.611,'3':.599,'4':.65,'5':.608,'6':.62,'7':.541,'8':.635,'9':.62,'/':.533,' ':.255,R:.698,Z:.636,C:.636,V:.692,H:.728,W:.85,Y:.698,T:.608,S:.618,Q:.72,A:.73,D:.72,E:.632,I:.3,J:.561,K:.724,L:.568,M:.811,N:.722,O:.72,P:.641,U:.72,X:.703,'+':.633};
  var wide=function(s){for(var i=0,n=0;i<s.length;i++)n+=ADV[s[i]]||.65;return n};
  var AT={w:0,h:0,r:0,li:0,si:0,xl:68,ms:104,snow:130,as:163,rot:212,dot:278};
  var KEYS=['w','h','r','li','si','dot','xl','ms','snow','as','rot'];
  var EX={w:205,h:55,r:16,zr:'',c:'',li:'91',si:'V',dot:'3523'};
  var P=function(r,a){a=a*Math.PI/180;return (CX+r*Math.sin(a)).toFixed(1)+' '+(CY-r*Math.cos(a)).toFixed(1)};
  var sector=function(a,b,r0,r1){var l=b-a>180?1:0;return 'M'+P(r1,a)+'A'+r1+' '+r1+' 0 '+l+' 1 '+P(r1,b)+'L'+P(r0,b)+'A'+r0+' '+r0+' 0 '+l+' 0 '+P(r0,a)+'Z'};
  var deg=function(px){return px/BASE*180/Math.PI};

  // Написи: [ключ або '' для тьмяного тексту, текст]
  function words(s){
    var a=[];
    if(s.w)a.push(['w',''+s.w],['','/'],['h',''+s.h],['',' '],['r',s.zr+'R'+s.r+s.c],['',' ']);
    if(s.li)a.push(['li',s.li]);
    if(s.si)a.push(['si',s.si]);
    return [[0,34,a],[AT.xl,22,[['xl','EXTRA LOAD']]],[AT.ms,28,[['ms','M+S']]],[AT.as,22,[['as','ALL SEASON']]],[AT.rot-7,22,[['rot','ROTATION']]],
      [AT.dot,24,[['dot','DOT'],['','  XXXX XXXX  '],['dot',s.dot||EX.dot]]]];
  }
  function ring(s){
    var o='',box={};
    var mark=function(k,a,b,inner){var g=box[k];o+='<g'+(k?' data-k="'+k+'"':' class="dim"')+'>'+(k?'<path class="hit" d="'+sector(a,b,206,284)+'"/>':'')+inner+'</g>';if(k)box[k]=g?[Math.min(g[0],a),Math.max(g[1],b)]:[a,b]};
    words(s).forEach(function(l){
      var fs=l[1],tot=0;l[2].forEach(function(p){tot+=wide(p[1])});
      var a=l[0]-deg(tot*fs)/2;
      l[2].forEach(function(p){
        var c=a;
        for(var i=0,t='';i<p[1].length;i++){var w=deg((ADV[p[1][i]]||.65)*fs);if(p[1][i]!==' ')t+='<text transform="rotate('+(c+w/2).toFixed(2)+' '+CX+' '+CY+')" x="'+CX+'" y="'+(CY-BASE)+'" font-size="'+fs+'">'+p[1][i]+'</text>';c+=w}
        mark(p[0],a,c,t);a=c;
      });
    });
    // гора з трьома вершинами і сніжинка
    var fl='';for(var i=0;i<3;i++)fl+='<path d="M0-8V8M-3-7L0-4L3-7M-3 7L0 4L3 7" transform="rotate('+i*60+')"/>';
    mark('snow',AT.snow-9,AT.snow+9,'<g class="ln" transform="rotate('+AT.snow+' '+CX+' '+CY+') translate('+CX+' '+(CY-BASE-14)+')"><path d="M-25 17L-14-6L-8 2L0-18L8 2L14-6L25 17Z" stroke-width="2.6"/><g transform="translate(0 5)" stroke-width="1.7">'+fl+'</g></g>');
    // стрілка обертання
    var e=AT.rot+18;
    mark('rot',AT.rot+8,e+3,'<path class="ln" stroke-width="5" d="M'+P(BASE+8,AT.rot+9)+'A'+(BASE+8)+' '+(BASE+8)+' 0 0 1 '+P(BASE+8,e)+'M'+P(BASE+18,e-3)+'L'+P(BASE+8,e+.6)+'L'+P(BASE-2,e-3)+'"/>');
    return {svg:o,box:box};
  }
  function wheel(){
    var o='<circle cx="220" cy="330" r="312" fill="#1A2438"/>',i;
    for(i=0;i<72;i++)o+='<path d="M'+P(R,i*5)+'L'+P(R-13,i*5+1.6)+'" stroke="#0B1220" stroke-width="5"/>';
    o+='<circle cx="220" cy="330" r="297" fill="#26334D"/><circle cx="220" cy="330" r="290" fill="none" stroke="#3D4B66" stroke-width="2"/><circle cx="220" cy="330" r="200" fill="none" stroke="#3D4B66" stroke-width="2"/><circle cx="220" cy="330" r="193" fill="none" stroke="#1A2438" stroke-width="3"/>'
      +'<circle cx="220" cy="330" r="184" fill="#C6CFDD"/><circle cx="220" cy="330" r="173" fill="#33405A"/><circle cx="220" cy="330" r="112" fill="#8E9BB0"/><circle cx="220" cy="330" r="70" fill="#66748C"/>';
    for(i=0;i<5;i++)o+='<path transform="rotate('+(i*72+36)+' 220 330)" d="M192 290L200 166Q220 154 240 166L248 290Z" fill="#D3DBE7" stroke="#6B7A93"/>';
    o+='<circle cx="220" cy="330" r="54" fill="#BCC7D7" stroke="#6B7A93"/>';
    for(i=0;i<5;i++)o+='<circle transform="rotate('+i*72+' 220 330)" cx="220" cy="294" r="7" fill="#3C4960"/>';
    return o+'<circle cx="220" cy="330" r="20" fill="#0B4DA2"/>';
  }
  var M=window.MARK={KEYS:KEYS,AT:AT,EX:EX,P:P,ring:ring,wheel:wheel,
    svg:function(){return '<svg id="tm" viewBox="0 0 440 '+VH+'" role="img" aria-label="Боковина шини з маркуванням 205/55 R16 91V, DOT, Extra Load, M+S, сніжинкою, All Season і Rotation"><g id="tw">'+wheel()+'<g id="tr">'+ring(EX).svg+'</g></g></svg>'}};
  var svg=typeof document!=='undefined'&&document.getElementById('tm');if(!svg)return;

  /* ---------- сторінка ---------- */
  var $=function(i){return document.getElementById(i)},tw=$('tw'),tr=$('tr'),st=EX,key='w',ang=0,raf=0,mouse=matchMedia('(pointer:fine)').matches,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var turn=function(a){ang=a;tw.setAttribute('transform','rotate('+a.toFixed(2)+' '+CX+' '+CY+')')};
  function go(to){
    cancelAnimationFrame(raf);
    var from=ang,d=((to-from)%360+540)%360-180,t0=performance.now(),ms=Math.min(700,250+Math.abs(d)*4);
    if(still||Math.abs(d)<.1){turn(to);return}
    raf=requestAnimationFrame(function step(t){var p=Math.min(1,Math.max(0,(t-t0)/ms));turn(from+d*(1-Math.pow(1-p,3)));if(p<1)raf=requestAnimationFrame(step)});
  }
  var has=function(k){return k==='w'||k==='h'||k==='r'?!!st.w:k==='li'?!!st.li:k==='si'?!!st.si:true};
  function text(){
    var f=T.fmt,H=st.w*st.h/100;
    return {
      w:['Ширина '+st.w+' мм','Ширина шини від боковини до боковини.'],
      h:['Профіль '+st.h+'%','Висота боковини у відсотках від ширини. Тут це '+f(H)+' мм.'],
      r:['Диск '+st.r+' дюймів',(st.zr?'ZR ставлять на шини для швидкості понад 240 км/год. ':'R означає радіальну конструкцію, а не радіус. ')+(st.c?'C: шина для мікроавтобусів і легких вантажівок.':'Шина стає лише на диск такого діаметра.')],
      li:['Індекс навантаження '+st.li,st.kg?'Одна шина витримує '+f(st.kg)+' кг'+(st.li.indexOf('/')>0?'. Число після риски для здвоєних коліс.':', дві на одній осі '+f(st.kg*2)+' кг.'):'Такого індексу немає в таблиці, перевірте цифри.'],
      si:['Індекс швидкості '+st.si,'З цією шиною можна їхати до '+st.kmh+' км/год.'],
      dot:st.age?['DOT, дата '+st.dot,st.age+'.']:['DOT, дата випуску',st.dot?'Перевірте цифри: перші дві це тиждень від 01 до 53, другі дві рік.':'Останні чотири цифри: тиждень і рік. 3523 це 35-й тиждень 2023 року.'],
      xl:['Extra Load або XL','Посилена шина, витримує більшу вагу за звичайну такого ж розміру.'],
      ms:['M+S, болото і сніг','Напис ставить сам виробник, без обов\'язкового тесту.'],
      snow:['Сніжинка на тлі гори','Зчеплення на снігу перевірене тестом. Для зими шукайте саме цей знак.'],
      as:['All Season, всесезонна','Пишуть також 4S або 4Seasons. Для снігу краще, коли поруч є сніжинка на тлі гори.'],
      rot:['Rotation, напрямок обертання','Куди крутиться колесо, коли авто їде вперед. Стрілка є лише на шинах зі спрямованим малюнком.']
    }[key];
  }
  function draw(){
    var on=KEYS.filter(has);if(on.indexOf(key)<0)key=on[0];
    tr.innerHTML=ring(st).svg;
    [].forEach.call(tr.querySelectorAll('[data-k="'+key+'"]'),function(g){g.setAttribute('class','on')});
    var t=text(),fld=key==='dot'?'dot':AT[key]===0?'mark':'';
    $('tt').textContent=t[0];$('td').textContent=t[1];
    var b=$('tf');b.hidden=!fld;b.textContent=fld==='dot'?'Вписати свою дату':'Вписати своє маркування';b.dataset.f=fld;
  }
  function pick(k,by){if(!has(k))return;key=k;draw();go(-AT[k]);if(by==='tap'&&mouse&&!$('tf').hidden)$('i-'+$('tf').dataset.f).focus({preventScroll:true});if(by)T.track('tyre_mark',{mark:k})}
  function step(d){var on=KEYS.filter(has);pick(on[(on.indexOf(key)+d+on.length)%on.length],'step')}
  $('tp').onclick=function(){step(-1)};$('tn').onclick=function(){step(1)};
  $('tf').onclick=function(){var i=$('i-'+this.dataset.f);i.focus();i.select()};
  $('i-dot').addEventListener('focus',function(){if(key!=='dot')pick('dot')});
  $('i-mark').addEventListener('focus',function(){if(AT[key]!==0)pick(has('w')?'w':'li')});

  // Крутимо пальцем або мишею. Вертикальний рух лишаємо сторінці (touch-action у стилях).
  var dr=null,at=function(e){var b=svg.getBoundingClientRect(),k=440/b.width;return Math.atan2((e.clientX-b.left)*k-CX,CY-(e.clientY-b.top)*k)*180/Math.PI};
  svg.addEventListener('pointerdown',function(e){if(e.button)return;var g=e.target.closest('[data-k]');cancelAnimationFrame(raf);dr={x:e.clientX,a:at(e),from:ang,k:g&&g.dataset.k,mv:false};if(mouse)e.preventDefault()});
  svg.addEventListener('pointermove',function(e){
    if(!dr)return;
    if(!dr.mv){if(Math.abs(e.clientX-dr.x)<6)return;dr.mv=true;svg.setPointerCapture(e.pointerId)}
    turn(dr.from+at(e)-dr.a);
  });
  svg.addEventListener('pointerup',function(){
    if(!dr)return;var d=dr;dr=null;
    if(!d.mv){if(d.k)pick(d.k,'tap');else go(-AT[key]);return}
    var best=key,m=999;KEYS.filter(has).forEach(function(k){var x=Math.abs(((AT[k]+ang)%360+540)%360-180);if(x<m-.01){m=x;best=k}});
    pick(AT[best]===AT[key]?key:best,'drag');
  });
  svg.addEventListener('pointercancel',function(){if(dr){dr=null;go(-AT[key])}});
  addEventListener('pointerup',function(){if(dr&&!dr.mv)dr=null});

  M.update=function(s){st=s;draw()};
})();
