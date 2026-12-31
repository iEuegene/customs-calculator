// Малюнки коліс для шинного калькулятора: вигляд збоку, розріз під крилом і об'ємна модель. Розрахунок і тексти в tyre.js.
(function(){
const $=i=>document.getElementById(i), T=window.T, IN=25.4, MIN='\u2212', OLD='#E07A00', NEW='#0B4DA2', RED='#C9202E', GRN='#0B6B45';
const fmt=(n,d=0)=>T.fmt(n,d).replace('-',MIN);
const sg=(n,d=0)=>{const q=10**d;n=Math.round(n*q)/q;return (n>0?'+':'')+fmt(n===0?0:n,d)};
// частка ширини шини: вимірювальний, найвужчий і найширший диск
const meas=h=>h>=75?.7:h>=60?.75:h>=50?.8:h===45?.85:.9;
const lim=h=>h>=70?[.65,.85]:h>=50?[.7,.9]:h===45?[.8,.95]:[.85,1];
const half=x=>Math.min(12,Math.max(4,Math.round(x*2)/2));
function geo([w,h,r,j,e]){
  const H=w*h/100,b=j*IN/2,s=(w+.4*(j*IN-w*meas(h)))/2,m=Math.max(s,b+10);
  return {w,h,r,j,e,H,b,s,R:r*IN/2+H,Rr:r*IN/2,out:m-e,inn:m+e};
}

/* ---------- спільний профіль колеса: [вісь, радіус] у мм, мінус це назовні ---------- */
const bez=(p,n)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return [0,1].map(k=>p.length===4?u*u*u*p[0][k]+3*u*u*t*p[1][k]+3*u*t*t*p[2][k]+t*t*t*p[3][k]:u*u*p[0][k]+2*u*t*p[1][k]+t*t*p[2][k])});
function tyreOut(G,grooves){
  const {b,s,R,Rr,H,e}=G,t=s*.87,q=(8*s-b-t)/6,cr=x=>R-5*(x/t)**2,sh=R-Math.min(16,H*.16);
  const L=[...bez([[-b,Rr],[-q,Rr+H*.22],[-q,Rr+H*.6],[-t,sh]],16),...bez([[-t,sh],[-t+4,R-5],[-t*.8,cr(t*.8)]],5).slice(1)];
  const T=[];
  if(grooves)for(const g of [-.52,-.18,.18,.52]){const x=g*t,w=t*.045;T.push([x-w,cr(x)],[x-w,cr(x)],[x-w*.7,R-8],[x-w*.7,R-8],[x+w*.7,R-8],[x+w*.7,R-8],[x+w,cr(x)],[x+w,cr(x)])}
  else T.push([0,R]);
  return [...L,...T,...L.map(p=>[-p[0],p[1]]).reverse()].map(p=>[p[0]+e,p[1]]);
}
function tyreIn(G){
  const {b,s,R,Rr,H,e}=G,bi=b-17,si=s-9,t=s*.8,q=(8*si-bi-t)/6,top=R-19;
  const L=[[-bi,Rr+1],...bez([[-bi,Rr+13],[-q,Rr+H*.27],[-q,Rr+H*.58],[-t,top-H*.07]],14),...bez([[-t,top-H*.07],[-t+5,top],[-t*.75,top]],4).slice(1)];
  return [...L,...L.map(p=>[-p[0],p[1]]).reverse()].map(p=>[p[0]+e,p[1]]);
}
function rimPoly(G){
  const {b,Rr:r,e}=G,c=[[-b-9,r+13],[-b-5,r+17],[-b-1,r+13],[-b+1,r-2],[-b*.68,r-5],[-b*.6,r-8],[-b*.42,r-23],[b*.12,r-23],[b*.42,r-9],[b*.7,r-5],[b-1,r-2],[b+1,r+13],[b+5,r+17],[b+9,r+13]],n=c.length;
  const off=d=>c.map((p,i)=>{const a=c[Math.max(0,i-1)],z=c[Math.min(n-1,i+1)],x=z[0]-a[0],y=z[1]-a[1],l=Math.hypot(x,y)||1;return [p[0]-y/l*d+e,p[1]+x/l*d]});
  return [...off(0),...off(-7).reverse()];
}
const PAD=74;
const spokeAt=(G,t)=>{const o=Math.min(-12,G.e-G.b+24),r0=PAD-14,r1=G.Rr-9;return {r:r0+(r1-r0)*t,x:-11+(o+11)*(1-(1-t)**2),th:24-7*t}};
const brake=G=>Math.min(145,G.Rr-42);

/* ---------- вигляд збоку: половина до половини ---------- */
function side(A,B){
  const el=$('svg'),W=el.clientWidth||320,Hh=el.clientHeight||360;el.setAttribute('viewBox',`0 0 ${W} ${Hh}`);
  const g=Hh-10,x=W/2,k=Math.min((g-46)/2/Math.max(A.R,B.R),(W/2-8)/Math.max(A.R,B.R));
  const wheel=(G,id,c)=>{const y=g-G.R*k,R=G.R*k,r=G.Rr*k,u=v=>v*k;let sp='',bo='';
    for(let i=0;i<5;i++){const T=`transform="rotate(${i*72} ${x} ${y})"`;
      sp+=`<path d="M${x-u(30)} ${y-u(40)}L${x-u(23)} ${y-r+u(14)}Q${x} ${y-r+u(4)} ${x+u(23)} ${y-r+u(14)}L${x+u(30)} ${y-u(40)}Z" fill="url(#wsp)" stroke="#6B7A93" stroke-width="1" ${T}/><path d="M${x-u(9)} ${y-u(92)}L${x-u(6)} ${y-r+u(32)}H${x+u(6)}L${x+u(9)} ${y-u(92)}Z" fill="#7F8DA5" opacity=".55" ${T}/>`;
      bo+=`<circle cx="${x}" cy="${y-u(48)}" r="${u(9)}" fill="#3C4960" transform="rotate(${i*72+36} ${x} ${y})"/>`}
    const la=G.R*k-(R-r)*.6;
    return `<g clip-path="url(#wh${id})"><circle cx="${x}" cy="${y}" r="${R}" fill="url(#wru)"/>
      <circle cx="${x}" cy="${y}" r="${R-4}" fill="none" stroke="#11192A" stroke-width="8" stroke-dasharray="${u(15)} ${u(4)}"/>
      <circle cx="${x}" cy="${y}" r="${R-10}" fill="none" stroke="#4A5872" stroke-width="1"/><circle cx="${x}" cy="${y}" r="${r+(R-r)*.16}" fill="none" stroke="#4A5872" stroke-width="1.5"/>
      <circle cx="${x}" cy="${y}" r="${r+u(8)}" fill="#C6CFDD"/><circle cx="${x}" cy="${y}" r="${r-u(5)}" fill="#33405A"/>
      <circle cx="${x}" cy="${y}" r="${u(brake(G))}" fill="#A3AEC0"/><circle cx="${x}" cy="${y}" r="${u(brake(G)*.62)}" fill="#66748C"/>
      ${sp}<circle cx="${x}" cy="${y}" r="${u(PAD)}" fill="#BCC7D7" stroke="#6B7A93"/>${bo}<circle cx="${x}" cy="${y}" r="${u(27)}" fill="${c}"/>
      <circle cx="${x}" cy="${y}" r="${r+u(8)}" fill="none" stroke="${c}" stroke-width="3"/></g>
      <path id="wp${id}" d="M${x-la} ${y}A${la} ${la} 0 0 1 ${x+la} ${y}" fill="none"/>
      <text style="font-size:${Math.min(16,Math.max(11,(R-r)*.36))}px" fill="#E6ECF5" text-anchor="middle" dy=".1em"><textPath href="#wp${id}" startOffset="${id==='a'?23:77}%">${G.w}/${G.h} R${G.r}</textPath></text>`};
  const top=G=>g-2*G.R*k,sw=(G,d,c)=>{const a=top(G),z=a+(G.R-G.Rr)*k,X=x+d*9,m=(a+z)/2;return `<path d="M${X-4} ${a+1}h8M${X-4} ${z}h8M${X} ${a+1}V${z}" stroke="#fff" stroke-width="1.5"/><text x="${X+d*7}" y="${m+5}" fill="#fff" text-anchor="${d<0?'end':'start'}">${fmt(G.H)}</text>`};
  const lbl=(G,d,c,n)=>{const X=d<0?4:W-4,an=d<0?'start':'end';return `<text x="${X}" y="16" fill="${c}" text-anchor="${an}">${n}</text><text x="${X}" y="38" fill="${c}" text-anchor="${an}" style="font-size:22px;font-weight:800">${fmt(2*G.R)} мм</text>
    <path d="M${x} ${top(G)}H${x+d*Math.min(W/2-4,G.R*k*.62)}" stroke="${c}" stroke-width="2"/>`};
  el.innerHTML=`<defs><clipPath id="wha"><rect width="${x-1}" height="${Hh}"/></clipPath><clipPath id="whb"><rect x="${x+1}" width="${x}" height="${Hh}"/></clipPath>
   <radialGradient id="wru"><stop offset=".6" stop-color="#26334D"/><stop offset=".82" stop-color="#34435F"/><stop offset="1" stop-color="#1A2438"/></radialGradient><linearGradient id="wsp" x2="1" y2="0"><stop stop-color="#E9EEF5"/><stop offset=".5" stop-color="#CDD6E3"/><stop offset="1" stop-color="#A9B5C8"/></linearGradient></defs>
   <path d="M0 ${g}H${W}V${g+8}H0Z" fill="#CFD7E3"/>${wheel(A,'a',OLD)}${wheel(B,'b',NEW)}
   ${lbl(A,-1,OLD,'Штатне')}${lbl(B,1,NEW,'Нове')}${sw(A,-1)}${sw(B,1)}
   <path d="M${x} ${Math.min(top(A),top(B))-12}V${g}" stroke="#fff" stroke-width="2"/>
   <text x="${x}" y="${Math.min(top(A),top(B))-10}" text-anchor="middle" fill="#14223B">${sg(2*(B.R-A.R))} мм</text>`;
}

/* ---------- розріз під крилом ---------- */
function cut(A,B,go,gi){
  const el=$('cut'),W=el.clientWidth||320,Hh=el.clientHeight||460;el.setAttribute('viewBox',`0 0 ${W} ${Hh}`);
  const Rm=Math.max(A.R,B.R),lo=Math.max(A.out+go,B.out)+55,hi=Math.max(A.inn+gi,B.inn)+95,k=Math.min((Hh-8)/(Rm+140+88),W/(lo+hi)),
    x0=W/2+(lo-hi)/2*k,y0=Hh-88*k-4,X=v=>(x0+v*k).toFixed(1),Y=v=>(y0-v*k).toFixed(1),
    pl=a=>'M'+a.map(p=>X(p[0])+' '+Y(p[1])).join('L'),box=(x,y,w,h,f,r=0,m='')=>`<rect x="${X(x)}" y="${Y(y+h)}" width="${(w*k).toFixed(1)}" height="${(h*k).toFixed(1)}" rx="${r*k}" fill="${f}" ${m}/>`;
  const fx=-A.out-go,sx=A.inn+gi,F=A.R; // крило і стійка прив'язані до штатного колеса
  // пляма виступу
  const zone=(a,b,s)=>{const d=b-a;if(Math.abs(d)<.5)return '';const x=s<0?-Math.max(a,b):Math.min(a,b);return box(x,Math.min(A.Rr,B.Rr)-60,Math.abs(d),Rm-Math.min(A.Rr,B.Rr)+60,d>0?RED:GRN,0,'opacity=".28"')};
  const edge=(v,c,d)=>`<path d="M${X(v)} ${Y(Rm+4)}V${Y(Math.min(A.Rr,B.Rr)-62)}" stroke="${c}" stroke-width="2"${d?' stroke-dasharray="6 4"':''}/>`;
  // тіло спиці
  const a=[],b=[];for(let i=0;i<=14;i++){const p=spokeAt(B,i/14);a.push([p.x-p.th/2,p.r]);b.push([p.x+p.th/2,p.r])}
  // пружина
  let sp='';const s0=F+34,cx=sx+28;for(let i=0;i<6;i++){const y=s0+i*22;sp+=`<path d="M${X(cx-40)} ${Y(y)}L${X(cx+40)} ${Y(y+11)}" stroke="#7F8DA5" stroke-width="${9*k}" stroke-linecap="round"/>`}
  const to=tyreOut(B,true),ti=tyreIn(B),belt=n=>{const t=B.s*.72,q=[];for(let i=0;i<=10;i++){const v=-t+2*t*i/10;q.push([v+B.e,B.R-n-5*(v/B.s)**2])}return pl(q)};
  const bead=d=>{let o='';for(let i=0;i<3;i++)for(let j=0;j<3;j++)o+=`<circle cx="${X(B.e+d*(B.b-5-i*4))}" cy="${Y(B.Rr+5+j*4)}" r="${1.7*k}" fill="#D9B36A"/>`;return o};
  const br=brake(B),lab=(t,x,y,an='middle',c='#53617A')=>`<text x="${x}" y="${y}" text-anchor="${an}" fill="${c}" style="font-size:14px;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round">${t}</text>`;
  // залишок зазору: стрілка між новим колесом і крилом чи стійкою
  const dim=(e,w,left,d)=>{const y=+Y(A.Rr+A.H*.3),c=left>0?'#14223B':RED,q=+X(e),z=+X(w),l=Math.round(left),tx=d<0?Math.min(q,z)-7:Math.max(q,z)+7;
    return `${d<0?`<path d="M${z} ${Y(F+14)}V${y+8}" stroke="#53617A" stroke-width="1.5"/>`:''}<path d="M${q} ${y}H${z}" stroke="${c}" stroke-width="4"/>${lab(l>0?l+' мм':'Зачепить',d<0?Math.max(tx,l>0?46:70):Math.min(tx,W-(l>0?46:70)),y+5,d<0?'end':'start',c)}`};
  el.innerHTML=`<defs><linearGradient id="wal" x2="1" y2="0"><stop stop-color="#7FB0EA"/><stop offset="1" stop-color="#2F6FBF"/></linearGradient><linearGradient id="wst" x2="1" y2="0"><stop stop-color="#8492AA"/><stop offset=".35" stop-color="#D5DCE7"/><stop offset="1" stop-color="#76849C"/></linearGradient></defs>
   <path d="M${X(fx-14)} ${Y(F+18)}Q${X(fx-40)} ${Y(F+60)} ${X(fx-46)} ${Y(F+140)}H${X(fx-30)}Q${X(fx-24)} ${Y(F+72)} ${X(fx)} ${Y(F+30)}V${Y(F+14)}H${X(fx-12)}Z" fill="#8492AA"/>
   <path d="M${X(fx)} ${Y(F+26)}C${X(fx+30)} ${Y(F+72)} ${X(sx-70)} ${Y(F+76)} ${X(sx-6)} ${Y(F+58)}" fill="none" stroke="#B4BFD0" stroke-width="${6*k}"/>
   ${box(4,-24,sx+70,48,'url(#wst)',6)}${box(sx+2,-70,56,F*.5+70,'#A3AEC0',14)}${box(sx,F*.42,56,F*.58+10,'url(#wst)',5)}${box(sx-18,F+10,92,13,'#66748C',4)}${sp}
   ${box(16,40,9,br-40,'#66748C',2)}${box(28,40,9,br-40,'#66748C',2)}${box(0,-60,16,120,'#53617A',3)}${box(16,-46,30,92,'#7F8DA5',6)}${box(6,br-40,13,58,'#3C4960',4)}${box(34,br-40,14,58,'#3C4960',4)}${box(6,br+4,42,14,'#3C4960',5)}
   ${''}${zone(A.out,B.out,-1)}${zone(A.inn,B.inn,1)}
   <path d="${pl([...to,...ti.slice().reverse()])}Z" fill="#26334D"/>
   <path d="${belt(13)}" fill="none" stroke="#D9B36A" stroke-width="1.8"/><path d="${belt(16)}" fill="none" stroke="#D9B36A" stroke-width="1.8" stroke-dasharray="4 2"/>${bead(1)}${bead(-1)}
   <path d="${pl([...a,...b.reverse()])}Z" fill="url(#wal)" stroke="#0B4DA2"/>${box(-23,-PAD,23,2*PAD,'url(#wal)',4,'stroke="#0B4DA2"')}
   <path d="${pl(rimPoly(B))}Z" fill="#2F6FBF" stroke="#0B4DA2" stroke-linejoin="round"/>
   ${[-48,48].map(v=>box(-31,v-8,40,16,'#3C4960',3)).join('')}
   <path d="${pl(tyreOut(A,false))}" fill="none" stroke="${OLD}" stroke-width="2.5" stroke-dasharray="8 5"/>
   ${edge(-A.out,OLD,1)}${edge(-B.out,NEW)}${edge(A.inn,OLD,1)}${edge(B.inn,NEW)}
   <path d="M4 ${y0}H${W-4}" stroke="#14223B" stroke-opacity=".45" stroke-dasharray="16 4 3 4"/>
   ${dim(-B.out,fx,A.out+go-B.out,-1)}${dim(B.inn,sx,A.inn+gi-B.inn,1)}${lab('Крило',+X(fx-52)<50?+X(fx-8):+X(fx-54),+Y(F+104),+X(fx-52)<50?'start':'end')}${lab('Стійка',+X(sx+29),+Y(F*.27))}${lab('Маточина',Math.max(68,+X(-36)),+Y(-76),'end')}`;
}

/* ---------- об'ємна модель ---------- */
let three=null;
function init3(){
  const H=window.THREE,box=$('d3');let ren;
  try{ren=new H.WebGLRenderer({antialias:true,alpha:true})}catch(e){box.textContent='Браузер не підтримує об’ємну графіку.';return}
  ren.setPixelRatio(Math.min(2,devicePixelRatio||1));ren.outputEncoding=H.sRGBEncoding;ren.toneMapping=H.ACESFilmicToneMapping;ren.toneMappingExposure=.95;box.appendChild(ren.domElement);
  const sc=new H.Scene(),cam=new H.OrthographicCamera(-1,1,1,-1,1,6000);
  const room=new H.Scene();room.background=new H.Color(.2,.23,.28);
  for(const [x,y,z,w,h,i] of [[0,9,2,10,6,5],[-9,3,5,3,8,3],[9,2,5,2,9,4],[0,-9,0,14,14,.15],[0,1,-10,10,4,3]]){const m=new H.Mesh(new H.PlaneGeometry(w,h),new H.MeshBasicMaterial({color:new H.Color(i,i,i*1.03),side:H.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)}
  const pm=new H.PMREMGenerator(ren);sc.environment=pm.fromScene(room,.03).texture;
  const key=new H.DirectionalLight(0xffffff,1.1);key.position.set(-300,700,800);sc.add(key);
  const C=c=>new H.Color(c).convertSRGBToLinear(),M=(c,r,m,o)=>new H.MeshStandardMaterial({color:C(c),roughness:r,metalness:m,side:H.DoubleSide,...o});
  const mat={rub:M(0x2b3446,.72,0),cap:M(0x5d6c88,.9,0),sipe:M(0x0a0e17,1,0),alu:M(0xc9d3e2,.28,.85),rim:M(0x2f6fbf,.35,.6),dark:M(0x3c4960,.5,.6),disc:M(0x9aa5b8,.35,.8),old:new H.MeshBasicMaterial({color:C(0xE07A00),toneMapped:false}),gold:new H.MeshBasicMaterial({color:0xD9B36A})};
  const root=new H.Group(),tilt=new H.Group();tilt.rotation.x=Math.PI/2;root.add(tilt);sc.add(root);
  const D=Math.PI/180,mid=128,cutA=31,p0=(mid+cutA)*D,pl=(360-2*cutA)*D;let body=null,az=38,el=20;
  const V=a=>a.map(p=>new H.Vector2(p[1],-p[0]));
  const lathe=(a,m,full)=>new H.Mesh(new H.LatheGeometry(V([...a,a[0]]),full?128:110,full?0:p0,full?Math.PI*2:pl),m);
  const caps=(a,m,add)=>{for(const ph of [p0,p0+pl]){const c=new H.Mesh(new H.ShapeGeometry(new H.Shape(V(a))),m);c.rotation.y=ph-Math.PI/2;add(c)}};
  const cyl=(r,x0,x1,m,seg=64)=>{const c=new H.Mesh(new H.CylinderGeometry(r,r,x1-x0,seg),m);c.position.y=-(x0+x1)/2;return c};
  function build(A,B){
    if(body){tilt.remove(body);body.traverse(o=>o.geometry&&o.geometry.dispose())}
    body=new H.Group();const add=o=>body.add(o);
    const ty=[...tyreOut(B,true),...tyreIn(B).reverse()],ri=rimPoly(B);
    add(lathe(ty,mat.rub));caps(ty.filter((p,i)=>!i||p[0]!==ty[i-1][0]||p[1]!==ty[i-1][1]),mat.cap,add);add(lathe(ri,mat.alu));caps(ri,mat.rim,add);
    // блоки протектора
    const n=64,g=new H.BoxGeometry(5,1,4),im=new H.InstancedMesh(g,mat.sipe,n*4),o=new H.Object3D(),t=B.s*.87;let c=0;
    for(let i=0;i<n;i++){const ph=p0+pl*(i+.5)/n;for(const [f,w,sl] of [[-.68,.21,.12],[.68,.21,-.12],[-.35,.24,.5],[.35,.24,-.5]]){const r=B.R-5*f*f-2.1;o.position.set(r*Math.sin(ph),-(f*t+B.e),r*Math.cos(ph));o.rotation.set(0,ph-Math.PI/2,0);o.rotateX(sl);o.scale.set(1,w*t,1);o.updateMatrix();im.setMatrixAt(c++,o.matrix)}}
    add(im);
    // спиці
    for(let i=0;i<5;i++){const ph=(mid+36+i*72)*D,s=new H.BoxGeometry(1,1,1,18,1,6),p=s.attributes.position;
      for(let q=0;q<p.count;q++){const u=p.getX(q)+.5,v=p.getZ(q)*2,a=spokeAt(B,u),w=30-9*u+6*Math.max(0,u-.85)*6;p.setXYZ(q,a.r,-(a.x-(p.getY(q)>0?a.th/2*(1-.45*v*v):-a.th/2)),v*w)}
      s.computeVertexNormals();const m=new H.Mesh(s,mat.alu);m.rotation.y=ph-Math.PI/2;add(m);
      const bl=cyl(9,-32,-20,mat.dark,6),bp=(mid+i*72)*D;bl.position.x=48*Math.sin(bp);bl.position.z=48*Math.cos(bp);add(bl)}
    add(cyl(PAD,-23,0,mat.alu));add(cyl(28,-30,-20,mat.rim));
    const br=brake(B);add(cyl(br,16,25,mat.disc));add(cyl(br,28,37,mat.disc));add(cyl(br*.6,0,40,mat.dark));add(cyl(26,30,Math.max(120,B.inn+30),mat.dark,32));
    // штатне колесо кільцями
    const ring=(r,x)=>{const m=new H.Mesh(new H.TorusGeometry(r,2,8,128),mat.old);m.rotation.x=Math.PI/2;m.position.y=-x;add(m)},hs=A.Rr+A.H*.42;
    ring(hs,-A.out);ring(hs,A.inn);ring(A.R-2,A.e-A.s*.8);ring(A.R-2,A.e+A.s*.8);
    for(const ph of [p0,p0+pl]){const cv=new H.CatmullRomCurve3(tyreOut(A,false).map(p=>new H.Vector3(p[1],-p[0],0))),m=new H.Mesh(new H.TubeGeometry(cv,60,1.8,6),mat.old);m.rotation.y=ph-Math.PI/2;add(m)}
    body.position.y=(A.e+B.e)/2;tilt.add(body);size=Math.max(A.R,B.R)*1.1;draw();
  }
  let size=350,q=0;
  function draw(){if(q)return;q=requestAnimationFrame(()=>{q=0;const w=box.clientWidth,h=box.clientHeight;if(!w)return;const c=ren.domElement;if(c._w!==w||c._h!==h){ren.setSize(w,h);c._w=w;c._h=h}
    const s=Math.max(size,size*h/w)*1.0,a=w/h,v=a>=1?size:size/a;cam.left=-v*a;cam.right=v*a;cam.top=v;cam.bottom=-v;cam.updateProjectionMatrix();
    const x=az*D,y=el*D;cam.position.set(2000*Math.sin(x)*Math.cos(y),2000*Math.sin(y),2000*Math.cos(x)*Math.cos(y));cam.lookAt(0,0,0);ren.render(sc,cam)})}
  let dr=null;const lab=()=>{$('flip').textContent=Math.cos(az*D)>=0?'Зсередини':'Ззовні'};
  box.addEventListener('pointerdown',e=>{dr=[e.clientX,e.clientY];box.setPointerCapture(e.pointerId)});
  box.addEventListener('pointermove',e=>{if(!dr)return;az-=(e.clientX-dr[0])*.5;el=Math.max(-50,Math.min(70,el+(e.clientY-dr[1])*.4));dr=[e.clientX,e.clientY];lab();draw()});
  for(const n of ['pointerup','pointercancel'])box.addEventListener(n,()=>{dr=null});
  box.addEventListener('keydown',e=>{const d={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,6],ArrowDown:[0,-6]}[e.key];if(!d)return;e.preventDefault();az+=d[0];el=Math.max(-50,Math.min(70,el+d[1]));lab();draw()});
  $('flip').addEventListener('click',()=>{az=Math.cos(az*D)>=0?142:38;el=20;lab();draw()});
  const ro3=new ResizeObserver(draw);ro3.observe(box);
  three={build};
}


/* ---------- перемальовування ---------- */
// three.js важить близько 150 КБ у стиснутому вигляді, тому беремо його, лише коли людина дійшла до моделі.
let shown=null,opt=null,raf=0,dirty=true,seen=false,asked=false,cost=0;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function solid(){if(three&&seen&&dirty){const t=performance.now();three.build(...shown);cost=performance.now()-t;dirty=false}}
function paint(last){
  side(...shown);if(opt.disc)cut(...shown,opt.go,opt.gi);
  dirty=true;if(last||cost<10)solid();
}
function show(A,B,o){
  const same=opt&&opt.disc===o.disc;opt=o;cancelAnimationFrame(raf);
  if(!shown||still||!same){shown=[A,B];paint(true);return}
  const from=shown,to=[A,B],t0=performance.now();
  const step=t=>{const p=Math.min(1,Math.max(0,(t-t0)/220)),e=1-(1-p)**3;
    shown=[0,1].map(i=>{const g={};for(const f in to[i])g[f]=from[i][f]+(to[i][f]-from[i][f])*e;for(const f of ['w','h','r','j'])g[f]=to[i][f];return g});
    paint(p===1);if(p<1)raf=requestAnimationFrame(step)};
  raf=requestAnimationFrame(step);
}
function load(){
  if(asked)return;asked=true;
  const s=document.createElement('script');s.src='/assets/three/three-r128.min.js';
  s.onload=()=>{$('d3').textContent='';init3();solid()};s.onerror=()=>{$('d3').textContent='Модель не завантажилась. Оновіть сторінку.'};document.head.appendChild(s);
}
function watch(){
  const box=$('d3');
  new IntersectionObserver(x=>{seen=x[x.length-1].isIntersecting;if(seen){load();solid()}},{rootMargin:'120px'}).observe(box);
  let w=0;const ro=new ResizeObserver(()=>{const n=$('svg').clientWidth+$('cut').clientWidth;if(n!==w&&shown){w=n;side(...shown);if(opt.disc)cut(...shown,opt.go,opt.gi)}});ro.observe($('svg'));ro.observe($('cut'));
}
if(document.readyState==='complete')watch();else addEventListener('load',watch);
window.WHEEL={geo,lim,meas,half,show,RED,GRN,sg,fmt};
})();
