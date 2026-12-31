// Прилади з двома шкалами: манометр (PSI і бар) для /mpg-v-litry, спідометр (mph і км/год) для /myli-v-kilometry.
// DIAL.html збірка вставляє в сторінку, тут стрілка оживає. Значення зберігаємо в одиницях зовнішньої шкали.
(function(){
  var X=170,Y=168,R=158,A=132,MI=1.609344;
  var ua=function(n,d){var p=Math.pow(10,d);return String(Math.round(n*p)/p).replace('.',',')};
  var C={
    psi:{max:70,k:.0689476,v:35,u:['PSI','бар'],d:[1,2],big:10,small:2,big2:1,small2:.1,mid2:.5,dark:false,name:'манометр',
      zone:[29,38],chips:[[2,'2'],[2.2,'2,2'],[2.4,'2,4'],[2.6,'2,6'],[4.2,'4,2']],chipl:'Поставити стрілку, бар',
      say:function(v){return v<20?['Небезпечно мало','На такому тиску легкова шина мнеться і перегрівається. Підкачайте перед поїздкою.']:v<29?['Нижче звичного','Для більшості легкових це замало. Звірте з табличкою біля дверей водія.']:v<=38?['Звичний тиск для легкових','Точну цифру для свого авто дивіться на табличці біля дверей водія.']:v<56?['Вище звичного','Стільки буває для повного завантаження або посилених шин. Звірте з табличкою.']:['Тиск докатки','Стільки зазвичай качають у вузьку тимчасову запаску. Для звичайної шини це забагато.']}},
    mph:{max:140,k:MI,v:55,u:['mph','км/год'],d:[1,0],big:20,small:5,big2:20,small2:10,mid2:20,dark:true,name:'спідометр',
      marks:[20,50,90,110,130],chipl:'Ліміти в Україні, км/год',
      say:function(v){var k=Math.round(v*MI*10)/10;return k<=20?['Можна навіть у житловій зоні','Там ліміт 20 км/год, тримайте не більше 12 mph.']:k<=50?['Можна в населеному пункті','Ліміт 50 км/год, тримайте не більше 31 mph.']:k<=90?['Лише за містом','Ліміт 90 км/год, тримайте не більше 55 mph.']:k<=110?['Лише дорога з розділювальною смугою','Ліміт 110 км/год, тримайте не більше 68 mph.']:k<=130?['Лише автомагістраль','Ліміт 130 км/год, тримайте не більше 80 mph.']:['Швидше, ніж дозволено будь-де в Україні','Найвищий ліміт 130 км/год, тобто 80 mph.']}}
  };
  var rad=Math.PI/180,P=function(r,a){return (X+r*Math.sin(a*rad)).toFixed(1)+' '+(Y-r*Math.cos(a*rad)).toFixed(1)};
  var ang=function(c,v){return -A+2*A*v/c.max};
  var arc=function(r,a,b){return 'M'+P(r,a)+'A'+r+' '+r+' 0 '+(b-a>180?1:0)+' 1 '+P(r,b)};
  function svg(id){
    var c=C[id],o='',v,a,big,D=c.dark,ink=D?'#fff':'#14223B',two=D?'#FFC928':'#C9202E',m2=c.max*c.k;
    o+='<circle cx="'+X+'" cy="'+Y+'" r="166" fill="'+(D?'#0E1626':'#8492AA')+'"/><circle cx="'+X+'" cy="'+Y+'" r="'+R+'" fill="'+(D?'#1A2438':'#fff')+'"/>';
    if(c.zone)o+='<path d="'+arc(150,ang(c,c.zone[0]),ang(c,c.zone[1]))+'" fill="none" stroke="#3FA878" stroke-width="12"/>';
    for(v=0;v<=c.max+1e-6;v+=c.small){a=ang(c,v);big=v%c.big===0;o+='<path d="M'+P(R-2,a)+'L'+P(big?R-18:R-10,a)+'" stroke="'+ink+'" stroke-width="'+(big?3:1.5)+'"/>';if(big)o+=lab(P(R-32,a),v,18,ink)}
    o+='<path d="'+arc(100,-A,A)+'" fill="none" stroke="'+two+'" stroke-width="1.5"/>';
    for(var i=0;i*c.small2<=m2+1e-6;i++){v=i*c.small2;a=ang(c,v/c.k);var r=function(s){var q=v/s;return Math.abs(q-Math.round(q))<1e-6};big=r(c.big2);o+='<path d="M'+P(100,a)+'L'+P(big?88:r(c.mid2)?91:95,a)+'" stroke="'+two+'" stroke-width="'+(big?2.5:1.2)+'"/>';if(big&&(!D||i%4===0))o+=lab(P(D?73:74,a),Math.round(v),D?14:17,two)}
    if(c.marks)c.marks.forEach(function(k){a=ang(c,k/c.k);o+='<circle cx="'+P(108,a).split(' ')[0]+'" cy="'+P(108,a).split(' ')[1]+'" r="4.5" fill="#C9202E" stroke="#fff" stroke-width="1.5"/>'});
    o+='<text x="'+X+'" y="'+(Y+90)+'" font-size="20" fill="'+ink+'">'+c.u[0]+'</text><text x="'+X+'" y="'+(Y+60)+'" font-size="17" fill="'+two+'">'+c.u[1]+'</text>';
    return '<svg class="dl" id="d-'+id+'" viewBox="0 0 340 336" role="img" aria-label="'+c.name[0].toUpperCase()+c.name.slice(1)+' із двома шкалами: '+c.u[0]+' зовні, '+c.u[1]+' всередині">'+o
      +'<g class="nd" transform="rotate('+ang(c,c.v).toFixed(2)+' '+X+' '+Y+')"><path d="M'+(X-14)+' '+(Y+20)+'V'+(Y-158)+'H'+(X+14)+'V'+(Y+20)+'Z" fill="transparent"/><path d="M'+(X-5)+' '+(Y+22)+'L'+(X-1.5)+' '+(Y-140)+'H'+(X+1.5)+'L'+(X+5)+' '+(Y+22)+'Z" fill="'+(D?'#FF5A63':'#0B4DA2')+'"/><circle cx="'+X+'" cy="'+(Y-116)+'" r="10" fill="'+(D?'#FF5A63':'#0B4DA2')+'" stroke="#fff" stroke-width="3"/></g><circle cx="'+X+'" cy="'+Y+'" r="13" fill="'+(D?'#8492AA':'#14223B')+'"/></svg>';
  }
  function lab(p,t,s,f){p=p.split(' ');return '<text x="'+p[0]+'" y="'+(+p[1]+s*.36).toFixed(1)+'" font-size="'+s+'" fill="'+f+'">'+t+'</text>'}
  function html(id){
    var c=C[id],t=c.say(c.v),f=function(n){return '<div><label for="'+id+n+'">'+c.u[n]+'</label><input type="text" inputmode="decimal" autocomplete="off" id="'+id+n+'" value="'+ua(n?c.v*c.k:c.v,c.d[n])+'"></div>'};
    return '<div class="dc" data-dial="'+id+'">'+svg(id)+'<div class="ac" aria-live="polite"><b>'+t[0]+'</b><p>'+t[1]+'</p></div><div class="two">'+f(0)+f(1)+'</div><p class="hint">'+c.chipl+'</p><div class="ch">'
      +(c.marks?c.marks.map(function(k){return '<button type="button" class="lim" data-v="'+k+'" aria-label="'+k+' км/год">'+k+'</button>'}):c.chips.map(function(k){return '<button type="button" data-v="'+k[0]+'">'+k[1]+'</button>'})).join('')+'</div></div>';
  }
  window.DIAL={html:html};
  if(typeof document==='undefined')return;

  var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  [].forEach.call(document.querySelectorAll('[data-dial]'),function(box){
    var id=box.dataset.dial,c=C[id],s=box.querySelector('svg'),nd=s.querySelector('.nd'),inp=[document.getElementById(id+0),document.getElementById(id+1)],b=box.querySelector('.ac b'),p=box.querySelector('.ac p'),shown=c.v,raf=0,drag=false,used=false;
    var turn=function(v){shown=v;nd.setAttribute('transform','rotate('+ang(c,v).toFixed(2)+' '+X+' '+Y+')')};
    function to(v,fast){
      cancelAnimationFrame(raf);var from=shown,t0=performance.now();
      if(still||fast){turn(v);return}
      raf=requestAnimationFrame(function f(t){var q=Math.min(1,Math.max(0,(t-t0)/450));turn(from+(v-from)*(1-Math.pow(1-q,3)));if(q<1)raf=requestAnimationFrame(f)});
    }
    // skip: поле, у яке людина зараз пише, його не перезаписуємо
    function set(v,skip,fast){
      v=Math.max(0,v);var over=v>c.max,t=over?['За межами шкали','Числа під приладом правильні, стрілка вперлася в край.']:c.say(v);
      for(var i=0;i<2;i++)if(i!==skip)inp[i].value=ua(i?v*c.k:v,c.d[i]);
      if(b.textContent!==t[0])b.textContent=t[0];if(p.textContent!==t[1])p.textContent=t[1];
      to(Math.min(v,c.max),fast);
    }
    var mark=function(how){if(!used){used=true;T.track('dial',{dial:id,by:how})}};
    inp.forEach(function(el,i){el.addEventListener('input',function(){var n=T.toNum(el.value);if(isFinite(n)&&n>=0){set(i?n/c.k:n,i);mark('input')}})});
    box.querySelector('.ch').addEventListener('click',function(e){var q=e.target.closest('[data-v]');if(q){set(+q.dataset.v/c.k);mark('chip')}});
    // Кут поза шкалою (унизу) притягуємо до найближчого краю, щоб стрілка не стрибала через розрив
    function at(e){var r=s.getBoundingClientRect(),k=340/r.width,a=Math.atan2((e.clientX-r.left)*k-X,Y-(e.clientY-r.top)*k)/rad;
      if(drag){var now=ang(c,shown);if(now>60&&a<-90)a=A;if(now<-60&&a>90)a=-A}
      a=Math.max(-A,Math.min(A,a));var v=(a+A)/(2*A)*c.max,st=id==='psi'?.5:1;return Math.round(v/st)*st}
    nd.addEventListener('pointerdown',function(e){if(e.button)return;drag=true;s.setPointerCapture(e.pointerId);e.preventDefault()});
    s.addEventListener('pointermove',function(e){if(drag)set(at(e),-1,true)});
    s.addEventListener('pointerup',function(){if(drag){drag=false;mark('drag');justDragged=true;setTimeout(function(){justDragged=false},0)}});
    s.addEventListener('pointercancel',function(){drag=false});
    s.addEventListener('touchmove',function(e){if(drag)e.preventDefault()},{passive:false});
    var justDragged=false;
    s.addEventListener('click',function(e){if(justDragged)return;var r=s.getBoundingClientRect(),k=340/r.width,d=Math.hypot((e.clientX-r.left)*k-X,(e.clientY-r.top)*k-Y);if(d>30&&d<166){set(at(e));mark('tap')}});
    var last=null;DIAL[id]=function(v){if(v!==last){if(last!==null||v!==c.v)set(v);last=v}}; // форма перераховується часто, стрілку рухаємо лише на нове число
  });
})();
