(function(){
  var S=[['a95','А-95','#1D63C4',1],['dt','Дизель','#D9541E',3],['lpg','Газ','#009B7D',4],['a92','А-92','#B0408F',2]],on={a95:1,dt:1,lpg:1},range=365;
  var box=T.$('#fc'),P=T.$('.fc-p',box),K=T.$('.fc-k',box),D=[],V=[],cur=-1,geo;
  var MS=['січ','лют','бер','кві','тра','чер','лип','сер','вер','жов','лис','гру'],DAY=864e5;
  function f2(x){return x.toFixed(2).replace('.',',')}
  function dt(t){var d=new Date(t);return ('0'+d.getUTCDate()).slice(-2)+'.'+('0'+(d.getUTCMonth()+1)).slice(-2)+'.'+d.getUTCFullYear()}
  function keys(){
    K.innerHTML=S.map(function(s){
      var a=null,b=null;V.forEach(function(r){if(r[s[3]]){if(a===null)a=r[s[3]];b=r[s[3]]}});
      var c=b-a;
      return '<button type="button" data-k="'+s[0]+'" aria-pressed="'+!!on[s[0]]+'"><i style="background:'+s[2]+'"></i><span>'+s[1]+'</span><b>'+(b?f2(b):'–')+'</b><small>'+(b?(c>0?'+':c<0?'\u2212':'')+f2(Math.abs(c))+' за період':'')+'</small></button>';
    }).join('');
  }
  function ticks(a,b){
    var o=[],d,t,n=(b-a)/DAY,w=P.clientWidth<520;
    if(n<40){for(t=b;t>=a;t-=7*DAY)o.unshift([t,dt(t).slice(0,5)]);return o}
    var step=n<120?1:n<400?(w?3:2):n<2200?12:w?36:24;d=new Date(a);var y=d.getUTCFullYear(),m=d.getUTCMonth()+1;
    if(step>=12){y++;m=0}
    for(t=Date.UTC(y,m,1);t<=b;m+=step,t=Date.UTC(y,m,1)){d=new Date(t);o.push([t,step>=12?String(d.getUTCFullYear()):MS[d.getUTCMonth()]+(d.getUTCMonth()<step?' '+d.getUTCFullYear():'')])}
    return o;
  }
  function draw(){
    var last=D[D.length-1][0];V=range?D.filter(function(r){return r[0]>=last-range*DAY}):D;keys();
    var W=P.clientWidth,H=W<520?250:300,L=38,R=10,Tp=12,B=28,lo=1/0,hi=0,act=S.filter(function(s){return on[s[0]]});
    V.forEach(function(r){act.forEach(function(s){var v=r[s[3]];if(v){lo=Math.min(lo,v);hi=Math.max(hi,v)}})});
    var raw=Math.max(hi-lo,2)/4,p=Math.pow(10,Math.floor(Math.log(raw)/Math.LN10)),st=[1,2,5,10].map(function(x){return x*p}).filter(function(x){return x>=raw})[0];
    lo=Math.floor(lo/st)*st;hi=Math.ceil(hi/st)*st;
    var a=V[0][0],b=last,X=function(t){return L+(t-a)/(b-a||1)*(W-L-R)},Y=function(v){return Tp+(hi-v)/(hi-lo)*(H-Tp-B)};
    var g='',v,ex=Date.UTC(2027,0,1);
    for(v=lo;v<=hi+st/2;v+=st)g+='<line class="gr" x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text x="'+(L-7)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+T.fmt(v,1)+'</text>';
    ticks(a,b).forEach(function(t){var x=X(t[0]);if(x<L+8||x>W-R-8&&V.length>40)return;g+='<text x="'+Math.min(x,W-R-16)+'" y="'+(H-8)+'" text-anchor="middle">'+t[1]+'</text>'});
    if(ex>a&&ex<b)g+='<line class="ev" x1="'+X(ex)+'" x2="'+X(ex)+'" y1="'+Tp+'" y2="'+(H-B)+'"/><text x="'+(X(ex)-5)+'" y="'+(Tp+9)+'" text-anchor="end">новий акциз</text>';
    act.forEach(function(s){
      var d='',pt=null;V.forEach(function(r){var v=r[s[3]];if(!v)return;d+=(pt===null||r[0]-pt>45*DAY?'M':'L')+X(r[0]).toFixed(1)+' '+Y(v).toFixed(1);pt=r[0]});
      g+='<path d="'+d+'" stroke="'+s[2]+'"/>';
    });
    P.innerHTML='<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" tabindex="0" role="img" aria-label="Середні ціни на '+act.map(function(s){return s[1]}).join(', ')+' з '+dt(a)+' до '+dt(b)+'">'+g+'<g class="cr"></g></svg><div class="tip" hidden></div>';
    geo={X:X,Y:Y,W:W,H:H,L:L,R:R,T:Tp,B:B,a:a,b:b,act:act};cur=-1;
  }
  function point(i){
    cur=i;var r=V[i],c=T.$('.cr',P),t=T.$('.tip',P);if(!r){c.innerHTML='';t.hidden=true;return}
    var x=geo.X(r[0]);
    c.innerHTML='<line x1="'+x+'" x2="'+x+'" y1="'+geo.T+'" y2="'+(geo.H-geo.B)+'"/>'+geo.act.map(function(s){return r[s[3]]?'<circle cx="'+x+'" cy="'+geo.Y(r[s[3]])+'" r="4.5" fill="'+s[2]+'"/>':''}).join('');
    t.innerHTML='<b>'+dt(r[0])+'</b>'+geo.act.slice().sort(function(p,q){return (r[q[3]]||0)-(r[p[3]]||0)}).map(function(s){return '<span><i style="background:'+s[2]+'"></i>'+s[1]+'<em>'+(r[s[3]]?f2(r[s[3]]):'–')+'</em></span>'}).join('');
    t.hidden=false;var w=t.offsetWidth;t.style.left=Math.max(0,Math.min(geo.W-w,x>geo.W/2?x-w-12:x+12))+'px';
  }
  function near(e){
    var t=geo.a+(e.clientX-P.getBoundingClientRect().left-geo.L)/(geo.W-geo.L-geo.R)*(geo.b-geo.a),l=0,h=V.length-1,m;
    while(l<h){m=(l+h)>>1;if(V[m][0]<t)l=m+1;else h=m}
    if(l&&t-V[l-1][0]<V[l][0]-t)l--;point(l);
  }
  T.json('/api/fuel-history').then(function(j){
    D=j.days.map(function(r){return [Date.parse(r[0]+'T00:00:00Z')].concat(r.slice(1))});
    if(D.length<30)return;
    box.hidden=false;draw();
    P.addEventListener('pointermove',near);P.addEventListener('pointerdown',near);P.addEventListener('pointerleave',function(){point(-1)});
    P.addEventListener('keydown',function(e){var s=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;if(s){e.preventDefault();point(Math.max(0,Math.min(V.length-1,cur<0?V.length-1:cur+s)))}else if(e.key==='Escape')point(-1)});
    P.addEventListener('focusout',function(){point(-1)});
    box.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      if(b.dataset.d){range=+b.dataset.d;T.$$('.fc-r button',box).forEach(function(x){x.setAttribute('aria-pressed',x===b)});draw()}
      else{var k=b.dataset.k,n=S.filter(function(s){return on[s[0]]}).length;if(on[k]&&n===1)return;on[k]=on[k]?0:1;draw();T.$('[data-k="'+k+'"]',K).focus()}
    });
    var w=P.clientWidth;addEventListener('resize',function(){if(P.clientWidth!==w){w=P.clientWidth;draw()}});
  }).catch(function(){});
})();
