// Шкала 183 днів для /pereoformlennia-avto: реєстрація, межа і дата продажу, яку можна тягнути. Правило рахує rereg.js.
// DAYS.html збірка вставляє в сторінку з прикладом, далі дані приходять у DAYS.update.
(function(){
  var DAY=864e5,L=14,W=412,Y27=Date.UTC(2027,0,1);
  var M=['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'],MS=['січ','лют','бер','кві','тра','чер','лип','сер','вер','жов','лис','гру'];
  var ua=function(t){var d=new Date(t);return d.getUTCDate()+' '+M[d.getUTCMonth()]+' '+d.getUTCFullYear()};
  // s: rd, sd, free (мс), base (ставка без правила, 0 / 0.1 / 0.23), inh, bad
  function axis(s){var a=Math.min(s.rd,s.sd),b=Math.max(s.rd+275*DAY,s.sd+40*DAY),p=(b-a)*.03;return [a-p,b]}
  function svg(s,ax){
    var X=function(t){return L+(t-ax[0])/(ax[1]-ax[0])*W},o='',c=function(v,a,b){return Math.max(a,Math.min(b,v))};
    // відрізки шкали: до 2027 правила немає, далі до межі 23%
    var cut=[s.rd],seg=[];
    if(!s.inh&&s.base<.23&&s.free>Y27){if(s.rd<Y27)cut.push(Y27);cut.push(s.free)}
    cut.push(ax[1]);
    for(var i=0;i<cut.length-1;i++){var a=cut[i];seg.push([a,cut[i+1],!s.inh&&a>=Y27&&a<s.free?.23:s.base])}
    o+='<rect x="'+L+'" y="62" width="'+W+'" height="36" rx="6" fill="#CFD7E3"/>';
    seg.forEach(function(g,i){var x=X(g[0]),w=X(g[1])-x,l=i===seg.length-1;
      o+='<rect x="'+x.toFixed(1)+'" y="62" width="'+w.toFixed(1)+'" height="36"'+(l?' rx="6"':'')+' fill="'+(g[2]>=.23?'#C9202E':g[2]?'#C26A00':'#0B6B45')+'"/>'+(l&&w>12?'<rect x="'+x.toFixed(1)+'" y="62" width="6" height="36" fill="'+(g[2]>=.23?'#C9202E':g[2]?'#C26A00':'#0B6B45')+'"/>':'');
      if(w>44)o+='<text x="'+(x+w/2).toFixed(1)+'" y="87" font-size="19" fill="#fff">'+Math.round(g[2]*100)+'%</text>'});
    // місяці або роки
    var d=new Date(ax[0]),y=d.getUTCFullYear(),m=d.getUTCMonth()+1,yr=(ax[1]-ax[0])/DAY>460,last=-99;
    for(var t=Date.UTC(y,m,1);t<ax[1];t=Date.UTC(y,++m,1)){var q=new Date(t),mo=q.getUTCMonth(),x2=X(t);if(yr&&mo)continue;
      o+='<path d="M'+x2.toFixed(1)+' 98v6" stroke="#8492AA" stroke-width="1.5"/>';
      if(x2-last>(yr?44:36)&&x2<418){o+='<text x="'+x2.toFixed(1)+'" y="118" font-size="13" fill="#53617A"'+(mo?'':' class="yr"')+'>'+(mo?MS[mo]:q.getUTCFullYear())+'</text>';last=x2}}
    // прапорці
    var r=X(s.rd);
    o+='<path d="M'+r.toFixed(1)+' 22V98" stroke="#14223B" stroke-width="2.5"/><text x="'+(r+6).toFixed(1)+'" y="19" font-size="14" fill="#14223B" text-anchor="start" class="st">Реєстрація '+ua(s.rd)+'</text>';
    if(!s.inh&&s.free<ax[1]){var f=X(s.free),e=f>215;
      o+='<path d="M'+f.toFixed(1)+' 34V98" stroke="#0B6B45" stroke-width="2.5"/><circle cx="'+f.toFixed(1)+'" cy="34" r="4" fill="#0B6B45"/><text x="'+(f+(e?-9:9)).toFixed(1)+'" y="46" font-size="14" fill="#0B6B45" class="'+(e?'en':'st')+'">'+'184 дні, '+ua(s.free)+'</text>'}
    // дата продажу
    var z=X(s.sd),bx=c(z,84,356);
    o+='<g class="gr"><path d="M'+(z-24).toFixed(1)+' 54h48v90h-48z" fill="transparent"/><path d="M'+z.toFixed(1)+' 56V130" stroke="#0B4DA2" stroke-width="4"/><circle cx="'+z.toFixed(1)+'" cy="80" r="14" fill="#0B4DA2" stroke="#fff" stroke-width="3"/><path d="M'+(z-3).toFixed(1)+' 75l-5 5l5 5M'+(z+3).toFixed(1)+' 75l5 5l-5 5" fill="none" stroke="#fff" stroke-width="2.4"/><rect x="'+(bx-80).toFixed(1)+'" y="128" width="160" height="42" rx="8" fill="#0B4DA2"/><text x="'+bx.toFixed(1)+'" y="144" font-size="13" fill="#fff">Продаж</text><text x="'+bx.toFixed(1)+'" y="162" font-size="16" fill="#fff">'+ua(s.sd)+'</text></g>';
    return o;
  }
  var ex={rd:Date.UTC(2026,9,1),sd:Y27,free:Date.UTC(2026,9,1)+184*DAY,base:0};
  window.DAYS={html:function(){return '<div class="dy" id="dy"><svg id="ds" viewBox="0 0 440 176" role="img" aria-label="Шкала часу: дата реєстрації, 184 дні володіння і дата продажу. До межі податок 23%, після неї перший продаж без податку">'+svg(ex,axis(ex))+'</svg><div class="ac" aria-live="polite"><b id="dt">Податок 92 000 грн</b><p id="dd">Авто у власності 92 дні. Якщо почекати ще 92 дні, податку не буде.</p></div><button type="button" class="lk" id="dg">Поставити першу вигідну дату</button><p class="hint" id="dx">Це приклад. Впишіть свою дату реєстрації або тягніть синю мітку.</p></div>'}};
  if(typeof document==='undefined')return;
  var $=function(i){return document.getElementById(i)},el=$('ds');if(!el)return;
  var st=null,ax=null,drag=null,used=false;
  function days(n){var a=n%10,b=n%100;return n+' '+(a===1&&b!==11?'день':a>1&&a<5&&(b<12||b>14)?'дні':'днів')}
  DAYS.update=function(s){
    st=s;if(!drag)ax=axis(s);el.innerHTML=svg(s,ax);
    var own=Math.round((s.sd-s.rd)/DAY),wait=Math.round((s.free-s.sd)/DAY),t,d,nw=s.sd>=Y27;
    t=s.tax?'Податок '+T.uah(s.tax):'Без податку';
    if(s.bad){t='Перевірте дати';d='Продаж не може бути раніше за реєстрацію.'}
    else if(s.inh)d='Авто зі спадщини, тож правило 183 днів не діє.'+(s.tax?' Ставка залежить лише від того, який це продаж за рік.':'');
    else if(s.base===.23)d='Третій продаж за рік: 23%, скільки б ви не володіли авто.';
    else if(s.fast)d='Авто у власності '+days(own)+'. Якщо почекати ще '+days(wait)+', '+(s.base?'податок буде '+T.uah(s.price*s.base)+'.':'податку не буде.');
    else if(!nw)d='До кінця 2026 року правило 183 днів ще не діє.'+(s.base?' Другий продаж за рік: 10%.':'');
    else d='Авто у власності '+days(own)+', правило 183 днів виконане.'+(s.base?' Другий продаж за рік: 10%.':'');
    $('dt').textContent=t;$('dd').textContent=d;$('dg').hidden=!s.fast||s.base===.23;$('dx').hidden=!s.example;
  };
  var iso=function(t){return new Date(t).toISOString().slice(0,10)};
  function put(t){
    // Людина рушила приклад: його дата стає значенням поля, щоб рахувала вся форма
    if(st.example)T.set('rd',iso(st.rd));
    T.set('sd',iso(t));$('i-sd').dispatchEvent(new Event('input',{bubbles:true}));
    if(!used){used=true;T.track('days_scale',{})}
  }
  function at(e){var b=el.getBoundingClientRect(),x=(e.clientX-b.left)*440/b.width,t=ax[0]+(x-L)/W*(ax[1]-ax[0]);
    t=Math.round(t/DAY)*DAY;t=Math.max(st.rd,Math.min(Math.floor(ax[1]/DAY)*DAY,t));
    if(!st.inh&&Math.abs(t-st.free)<=(ax[1]-ax[0])*.012)t=st.free;return t}
  el.addEventListener('pointerdown',function(e){if(e.button||!st||st.bad)return;drag={x:e.clientX,mv:false};if(e.pointerType==='mouse')e.preventDefault()});
  el.addEventListener('pointermove',function(e){if(!drag)return;if(!drag.mv){if(Math.abs(e.clientX-drag.x)<4)return;drag.mv=true;el.setPointerCapture(e.pointerId)}var t=at(e);if(t!==st.sd)put(t)});
  el.addEventListener('pointerup',function(e){if(!drag)return;var d=drag,t=at(e);if(!d.mv)put(t);drag=null;DAYS.update(st)});
  el.addEventListener('pointercancel',function(){if(drag){drag=null;DAYS.update(st)}});
  addEventListener('pointerup',function(){if(drag&&!drag.mv)drag=null});
  $('dg').onclick=function(){put(st.free)};
})();
