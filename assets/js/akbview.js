// Малюнки для /zariadka-akumuliatora: акумулятор у розрізі з мультиметром і підключення зарядного по кроках.
// AKBV.view і AKBV.scene збірка вставляє в HTML, розрахунок заряду в akb.js.
(function(){
  var RED='#C9202E',BLK='#1A2438',YEL='#FFC928',MIN='\u2212';
  var mix=function(a,b,t){return 'rgb('+a.map(function(x,i){return Math.round(x+(b[i]-x)*t)}).join(',')+')'};
  // Густина і точка замерзання за зарядом, ті самі числа, що в таблиці на сторінці
  var FR=[[0,-7],[25,-15],[50,-23],[75,-35],[100,-55]],DN=[[0,1.12],[25,1.155],[50,1.19],[75,1.225],[100,1.265]];
  function lin(T,p){for(var i=1;i<T.length;i++)if(p<=T[i][0]){var a=T[i-1],b=T[i];return a[1]+(p-a[0])/(b[0]-a[0])*(b[1]-a[1])}return T[T.length-1][1]}
  var ua=function(n,d){return n.toFixed(d).replace('.',',').replace('-',MIN)};
  var color=function(p){return p>=90?'#0B6B45':p>=60?'#5E8C1A':p>25?'#E07A00':RED};

  /* ---------- розріз: s={u:вольти або null, p:відсоток або null, wet} ---------- */
  function view(s){
    var p=s.p===null?100:s.p,t=p/100,o='',i,j,k,wet=s.wet;
    o+='<rect x="14" y="66" width="238" height="166" rx="8" fill="#26334D"/><rect x="8" y="56" width="250" height="18" rx="5" fill="#33405A"/>';
    // шість банок
    for(i=0;i<6;i++){
      var x=24+i*37;
      o+='<rect x="'+x+'" y="82" width="33" height="102" rx="3" fill="#EEF2F7"/><rect x="'+x+'" y="92" width="33" height="92" rx="3" fill="'+mix([214,232,246],[92,160,214],t)+'"/>';
      for(j=0;j<4;j++){
        var px=x+4+j*7;
        o+='<rect x="'+px+'" y="99" width="4.6" height="80" fill="'+(j%2?'#7F8DA5':'#7A4B35')+'"/>';
        // сульфат: що менше заряду, то більше білих кристалів
        for(k=0;k<9;k++){var h=((i*7+j*5+k*11)%36)/36;if(s.p!==null&&h<(1-t)*1.02)o+='<circle cx="'+(px+(k%2?4.4:.4))+'" cy="'+(104+k*8.6)+'" r="'+(1.5+1.1*(1-t)).toFixed(1)+'" fill="#fff"/>'}
      }
    }
    // шкала заряду
    o+='<rect x="24" y="192" width="218" height="30" rx="5" fill="#14223B"/><rect x="27" y="195" width="'+(212*(s.p===null?0:t)).toFixed(1)+'" height="24" rx="3" fill="'+color(p)+'"/><text x="133" y="214" fill="#fff" font-size="20">'+(s.p===null?'?':Math.round(p)+'%')+'</text>';
    // клеми
    o+='<rect x="38" y="40" width="26" height="18" rx="3" fill="#A3AEC0"/><rect x="202" y="40" width="26" height="18" rx="3" fill="#A3AEC0"/><text x="82" y="52" font-size="24" fill="'+RED+'">+</text><text x="184" y="51" font-size="24" fill="'+BLK+'">'+MIN+'</text>';
    // мультиметр
    o+='<path d="M306 72C300 4 70 -8 52 34" fill="none" stroke="'+RED+'" stroke-width="4"/><path d="M328 72C326 22 236 8 216 34" fill="none" stroke="'+BLK+'" stroke-width="4"/>'
      +'<path d="M48 22h8l-2 20h-4z" fill="'+RED+'"/><path d="M211 22h8l-2 20h-4z" fill="'+BLK+'"/>'
      +'<rect x="272" y="66" width="92" height="166" rx="12" fill="'+YEL+'"/><rect x="279" y="74" width="78" height="150" rx="7" fill="#33405A"/><rect x="284" y="82" width="68" height="42" rx="4" fill="#CFE0C8"/>'
      +'<text x="318" y="112" font-size="25" fill="#14223B">'+(s.u===null?'---':ua(s.u,2))+'</text>'
      +'<circle cx="318" cy="174" r="27" fill="#14223B"/><path d="M318 174L302 158" stroke="#fff" stroke-width="5" stroke-linecap="round"/><text x="295" y="147" font-size="15" fill="#fff">V</text><path d="M302 214h32" stroke="#6F7E99" stroke-width="4" stroke-linecap="round"/>';
    // термометр: синя частина це мороз, за якого електроліт уже лід
    if(wet&&s.p!==null){
      var f=lin(FR,p),y=function(c){return 52-c*2.4},yy=y(f);
      o+='<text x="400" y="20" font-size="15" fill="#53617A">Замерзне</text><text x="400" y="39" font-size="18" fill="#0B4DA2">'+MIN+Math.round(-f)+' °C</text>'
        +'<rect x="392" y="50" width="16" height="152" rx="8" fill="#fff" stroke="#8492AA" stroke-width="2"/><path d="M393 '+yy.toFixed(1)+'H407V194A7 7 0 0 1 393 194Z" fill="#4E9BE0"/><path d="M386 '+yy.toFixed(1)+'H414" stroke="#0B4DA2" stroke-width="3"/>';
      for(i=0;i<=60;i+=20)o+='<path d="M408 '+y(-i)+'h3" stroke="#8492AA" stroke-width="2"/><text x="426" y="'+(y(-i)+5)+'" font-size="13" fill="#53617A">'+(i?MIN+i:0)+'</text>';
      o+='<g transform="translate(400 218)" stroke="#4E9BE0" stroke-width="2.4" stroke-linecap="round">'+[0,60,120].map(function(a){return '<path d="M0-10V10M-3-8L0-5L3-8M-3 8L0 5L3 8" fill="none" transform="rotate('+a+')"/>'}).join('')+'</g>';
    }
    return o;
  }
  function say(s){
    var p=s.p,a;
    if(p===null)return s.u!==null&&s.u>=13?['Це не напруга спокою','Працює двигун або зарядне, чи їх щойно вимкнули. Поміряйте через 4 години.']:['Перевірте напругу','У 12-вольтового акумулятора в спокої вона приблизно від 11 до 13 В.'];
    a=p>=90?['Заряджений','Пластини чисті, кислота густа.']:p>=60?['Краще підзарядити','На пластинах уже осідає сульфат, кислота рідшає.']:p>25?['Час заряджати','Сульфату більше, кислота ще рідша.']:['Глибокий розряд','Пластини вкриті сульфатом. Частину ємності можна втратити назавжди.'];
    if(s.wet)a[1]+=' Густина близько '+ua(Math.round(lin(DN,p)*200)/200,3)+'.';
    return a;
  }

  /* ---------- підключення по кроках: r,b,v від 0 (висить) до 1 (підключено) ---------- */
  var S=[ // [плюс, мінус, вилка, заряд, заголовок, текст, текст для авто]
    [0,0,0,.5,'Огляньте корпус','Тріснутий, здутий або замерзлий заряджати не можна. Зарядне поки не в розетці.'],
    [1,0,0,.5,'Плюс на плюс','Червоний затискач на клему зі знаком +.'],
    [1,1,0,.5,'Мінус на мінус','Чорний затискач на клему зі знаком '+MIN+'.','Мінус на кузов','Чорний затискач на метал кузова або точку з інструкції до авто.'],
    [1,1,0,.5,'Виставте струм','Десята частина ємності: для 60 А·год це 6 А. І режим під свій тип акумулятора.'],
    [1,1,1,.75,'Тепер у розетку','Виділяється водень: провітрюйте, поруч жодного вогню та іскор.'],
    [1,1,0,1,'Зарядився: спершу вилка','Вийміть її з розетки до того, як чіпати затискачі. Так вони не іскритимуть під струмом.'],
    [1,0,0,1,'Зніміть мінус','Чорний затискач знімають першим.'],
    [0,0,0,1,'Зніміть плюс','Готово. Напругу перевіряйте щонайменше через 4 години.']];
  function clamp(x,y,c){return '<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+')"><path d="M-7 -4L-9 12H-3L-2 2H2L3 12H9L7 -4Z" fill="#A3AEC0" stroke="#53617A"/><path d="M-8 -30Q-10 -34 -5 -34L-1 -8H1L5 -34Q10 -34 8 -30L8 -3H-8Z" fill="'+c+'"/><circle cy="-5" r="3" fill="#fff"/></g>'}
  function scene(q){ // q={r,b,v,c,car,i}
    var L=function(a,b,t){return a+(b-a)*t},hop=function(t){return Math.sin(Math.PI*t)*26};
    var R=[L(262,96,q.r),L(66,102,q.r)-hop(q.r)],bt=q.car?[276,208]:[196,102],B=[L(292,bt[0],q.b),L(66,bt[1],q.b)-hop(q.b)*(q.car?.2:1)],V=[L(338,392,q.v),L(74,50,q.v)],o='',i;
    var hot=function(x,y,r){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+YEL+'" opacity=".55"/>'};
    o+='<path d="M0 236H440V260H0Z" fill="#CFD7E3"/>';
    if(q.car)o+='<path d="M0 222H440V260H0Z" fill="#0B4DA2"/><path d="M0 222H440" stroke="#083A7C" stroke-width="3"/><rect x="262" y="214" width="28" height="9" rx="2" fill="#A3AEC0"/><rect x="269" y="206" width="14" height="9" rx="2" fill="#D3DBE7" stroke="#53617A"/><text x="60" y="248" font-size="17" fill="#fff">Кузов авто</text>';
    // гачок для затискачів
    o+='<path d="M248 32H306" stroke="#8492AA" stroke-width="4" stroke-linecap="round"/>';
    if(q.i===1)o+=hot(96,106,24);if(q.i===2)o+=hot(bt[0],bt[1]+4,24);if(q.i===3)o+=hot(400,176,24);if(q.i===4||q.i===5)o+=hot(392,46,32);if(q.i===6)o+=hot(292,60,24);if(q.i===7)o+=hot(262,60,24);
    // акумулятор
    var y=q.car?-14:0;
    o+='<g transform="translate(0 '+y+')"><rect x="60" y="'+(128)+'" width="172" height="108" rx="7" fill="#26334D"/><rect x="54" y="'+(120)+'" width="184" height="15" rx="4" fill="#33405A"/><rect x="74" y="176" width="144" height="30" rx="5" fill="#14223B"/><rect x="77" y="179" width="'+(138*q.c).toFixed(1)+'" height="24" rx="3" fill="'+color(q.c*100)+'"/><text x="146" y="198" font-size="19" fill="#fff">'+Math.round(q.c*100)+'%</text><text x="96" y="162" font-size="26" fill="#FF8C94">+</text><text x="196" y="161" font-size="26" fill="#fff">'+MIN+'</text></g>'
      +'<rect x="86" y="'+(108+y)+'" width="20" height="13" rx="2" fill="#A3AEC0"/><rect x="186" y="'+(108+y)+'" width="20" height="13" rx="2" fill="#A3AEC0"/>';
    // штатний мінусовий дріт авто: через нього струм із кузова йде на клему
    if(q.car)o+='<path d="M202 101C252 100 246 150 246 222" fill="none" stroke="#1A2438" stroke-width="6"/><circle cx="246" cy="219" r="5" fill="#D3DBE7" stroke="#53617A"/>';
    if(q.v>.95)for(i=0;i<5;i++)o+='<circle class="h2" style="animation-delay:'+(-i*.5)+'s" cx="'+(118+i*14)+'" cy="'+(112+y)+'" r="'+(3+i%2)+'" fill="none" stroke="#4E9BE0" stroke-width="2"/>';
    // розетка
    o+='<rect x="366" y="20" width="52" height="52" rx="8" fill="#fff" stroke="#8492AA" stroke-width="2"/><circle cx="392" cy="46" r="17" fill="#EEF2F7" stroke="#8492AA"/><circle cx="385" cy="46" r="3" fill="#14223B"/><circle cx="399" cy="46" r="3" fill="#14223B"/>';
    // зарядне
    o+='<rect x="324" y="128" width="104" height="86" rx="9" fill="#0B6B45"/><rect x="332" y="138" width="48" height="26" rx="3" fill="'+(q.v>.95?'#CFE0C8':'#2B3A33')+'"/><text x="356" y="157" font-size="17" fill="#14223B">'+(q.v>.95?'6 A':'')+'</text><circle cx="400" cy="176" r="15" fill="#14223B"/><path d="M400 176L'+(q.i>=3?'408 164':'391 165')+'" stroke="#fff" stroke-width="4" stroke-linecap="round"/><text x="354" y="199" font-size="14" fill="#fff">Струм</text>';
    if(q.car){R[1]=L(66,88,q.r)-hop(q.r)}
    // дроти
    var w=function(x0,y0,x1,y1,c){return '<path d="M'+x0+' '+y0+'C'+(x0-40)+' '+(y0+6)+' '+(x1+Math.max(10,(x0-x1)*.22)).toFixed(1)+' '+(y1-34-Math.min(46,(x0-x1)*.3)).toFixed(1)+' '+x1.toFixed(1)+' '+(y1-32).toFixed(1)+'" fill="none" stroke="'+c+'" stroke-width="4.5" stroke-linecap="round"/>'};
    o+='<path d="M412 128C426 104 '+(V[0]+30).toFixed(1)+' 112 '+V[0].toFixed(1)+' '+(V[1]+20).toFixed(1)+'" fill="none" stroke="#33405A" stroke-width="4.5"/>';
    o+='<g transform="translate('+V[0].toFixed(1)+' '+V[1].toFixed(1)+')">'+(q.v<.95?'<path d="M-6 -14V-22M6 -14V-22" stroke="#8492AA" stroke-width="4"/>':'')+'<rect x="-14" y="-15" width="28" height="30" rx="7" fill="#33405A"/><rect x="-5" y="13" width="10" height="10" rx="3" fill="#33405A"/></g>';
    o+=w(324,148,R[0],R[1],RED)+w(324,190,B[0],B[1],BLK)+clamp(R[0],R[1],RED)+clamp(B[0],B[1],BLK);
    return o;
  }
  var q0={r:0,b:0,v:0,c:.5,car:false,i:0};
  window.AKBV={say:say,steps:S,
    view:function(){return '<svg id="av" viewBox="0 0 440 240" role="img" aria-label="Акумулятор у розрізі, мультиметр на клемах і термометр: як напруга показує заряд і температуру замерзання">'+view({u:12.2,p:44.7,wet:true})+'</svg>'},
    scene:function(){return '<svg id="as" viewBox="0 0 440 260" role="img" aria-label="Акумулятор, зарядний пристрій і розетка: порядок підключення затискачів">'+scene(q0)+'</svg>'}};
  if(typeof document==='undefined')return;
  var $=function(i){return document.getElementById(i)};if(!$('av'))return;

  /* ---------- повзунок і форма ---------- */
  var rg=$('ar'),byV=true;
  rg.addEventListener('input',function(){T.set(byV?'volt':'pct',Math.round(rg.value*100)/100)}); // далі подія спливає до форми, і вона рахує
  rg.addEventListener('change',function(){T.track('akb_slider',{by:byV?'volt':'pct'})});
  AKBV.update=function(s){
    byV=s.byV;
    rg.min=byV?11.7:0;rg.max=byV?12.9:100;rg.step=byV?.01:1;rg.value=byV?s.u||0:s.p;
    rg.setAttribute('aria-label',byV?'Напруга, В':'Заряд, %');
    $('al').textContent=byV?'11,7 В':'0%';$('ah2').textContent=byV?'12,9 В':'100%';
    $('av').innerHTML=view(s);var t=say(s);$('at').textContent=t[0];$('ad').textContent=t[1];
  };

  /* ---------- кроки ---------- */
  var n=0,cur=q0,raf=0,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var car=function(){return document.querySelector('[name=where]:checked').value==='car'};
  function go(k,jump){
    n=k;var s=S[n],c=car(),to={r:s[0],b:s[1],v:s[2],c:s[3]},from=cur,t0=performance.now(),x=c&&s[6];
    $('sn').textContent='Крок '+(n+1)+' з '+S.length;$('st').textContent=x?s[6]:s[4];$('sd').textContent=x?s[7]:s[5];
    $('sp').disabled=!n;$('sx').disabled=n===S.length-1;
    cancelAnimationFrame(raf);
    var draw=function(p){cur={car:c,i:n};['r','b','v','c'].forEach(function(f){cur[f]=from[f]+(to[f]-from[f])*p});$('as').innerHTML=scene(cur)};
    if(still||jump){draw(1);return}
    raf=requestAnimationFrame(function f(t){var p=Math.min(1,Math.max(0,(t-t0)/600));draw(p<.5?2*p*p:1-2*(1-p)*(1-p));if(p<1)raf=requestAnimationFrame(f)});
  }
  $('sp').onclick=function(){if(n)go(n-1)};
  $('sx').onclick=function(){if(n<S.length-1){go(n+1);if(n===1||n===S.length-1)T.track('akb_steps',{step:n+1})}};
  [].forEach.call(document.querySelectorAll('[name=where]'),function(e){e.addEventListener('change',function(){go(n,true)})});
  go(0,true);
})();
