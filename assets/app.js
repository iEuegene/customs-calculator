(function(){
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var nf={};
  function fmt(n,d){d=d||0;if(!isFinite(n))return '–';nf[d]=nf[d]||new Intl.NumberFormat('uk-UA',{minimumFractionDigits:0,maximumFractionDigits:d});return nf[d].format(n)}
  function uah(n,d){return fmt(n,d)+'\u00a0грн'}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  // Подія в GA4. Якщо stat.js заблоковано, сайт працює далі.
  function track(n,p){if(window.track)window.track(n,p)}
  function toNum(s){return parseFloat(String(s).replace(/[\s\u00a0]/g,'').replace(',','.'))}
  function getJSON(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}

  // Курс НБУ: усі валюти, грн за одиницю
  var FALL={EUR:48.15,USD:45.10,PLN:10.86,HUF:0.1317,CZK:1.9625,RON:9.0,CHF:52.14};
  var ratesP;
  function rates(){
    return ratesP=ratesP||getJSON('/api/rate').then(function(a){
      var m={live:true,date:(/^\d\d\.\d\d\.\d{4}$/.exec((a[0]||{}).exchangedate)||['сьогодні'])[0]};a.forEach(function(x){if(x.rate>0)m[x.cc]=+x.rate});
      if(!m.EUR||!m.USD)throw 0;return m;
    }).catch(function(){var m={live:false};for(var k in FALL)m[k]=FALL[k];return m});
  }
  // Середні ціни пального по мережах з таблиці сайту
  var fuelP;
  function fuel(){
    return fuelP=fuelP||getJSON('/api/fuel-prices').then(function(p){
      var o={live:true,updated:p.updated,networks:p.networks};
      ['a95','a92','dt','lpg'].forEach(function(k){
        var v=p.networks.map(function(n){return n[k]}).filter(function(x){return x>0});
        o[k]=v.reduce(function(a,b){return a+b},0)/v.length;
      });
      if(!o.a95||!o.dt)throw 0;return o;
    }).catch(function(){return {live:false,a95:74,a92:70,dt:86,lpg:54,networks:[]}});
  }

  // Витрата людини з журналу заправок або з одного бака. Живе в cookie, яку ставить /api/my-fuel.
  function mine(){
    var m=/(?:^|; )my_fuel=(\d+(?:\.\d+)?)_(a95|a92|dt|lpg)_(log|tank)/.exec(document.cookie);
    return m&&+m[1]>=2&&+m[1]<=30?{use:+m[1],fuel:m[2],src:m[3]}:null;
  }
  function setMine(o){
    document.cookie='my_fuel='+(o?o.use+'_'+o.fuel+'_'+o.src+';max-age=31536000':';max-age=0')+';path=/;secure;samesite=lax';
    fetch('/api/my-fuel',o?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o),keepalive:true}:{method:'DELETE',keepalive:true}).catch(function(){});
  }
  // Підставляє витрату в поле. Порядок: введене на сторінці, посилання "Поділитись", збережене, стандартне.
  function auto(name){
    var q=new URLSearchParams(location.search),el=$('#i-'+name),h=$('#mine'),d=$('#nomine'),def=toNum(el.defaultValue),many=!!$('[name=fuel]'),alien=q.has('fuel')||q.has(name),m=mine();
    if(m&&many&&!alien)set('fuel',m.fuel);
    return function(v){
      m=mine();
      var hit=!!m&&!alien&&!el.dataset.t&&(many?v.fuel===m.fuel:m.fuel==='a95'||m.fuel==='a92');
      if(!el.dataset.t){var n=hit?m.use:def;if(v[name]!==n){v[name]=n;set(name,n)}}
      if(h){h.hidden=!hit;if(hit)$('span',h).textContent=m.src==='log'?'Ваша витрата за журналом.':'Ваша збережена витрата.'}
      if(d)d.hidden=hit;
    };
  }

  var last=null;
  function show(o){
    last=o;
    var s=$('.sign');if(!s)return;
    $('.cap',s).textContent=o.cap;
    $('.total',s).innerHTML=o.total;
    $('dl',s).innerHTML=(o.rows||[]).map(function(r){return '<div><dt>'+esc(r[0])+(r[2]?'<small>'+esc(r[2])+'</small>':'')+'</dt><dd>'+esc(r[1])+'</dd></div>'}).join('');
    $('.note',s).innerHTML=o.note||'';
    var m=$('.mini');if(m){$('span',m).textContent=o.cap;$('b',m).textContent=$('.total',s).textContent}
  }

  function read(f){
    var v={};
    $$('input,select',f).forEach(function(e){
      if(!e.name)return;
      if(e.type==='radio'){if(e.checked)v[e.name]=e.value}
      else if(e.type==='checkbox')v[e.name]=e.checked;
      else if(e.type==='text'&&e.inputMode!=='text'){var n=toNum(e.value);v[e.name]=isFinite(n)?Math.max(0,n):0}
      else v[e.name]=e.value;
    });
    return v;
  }
  function set(name,val,soft){
    $$('[name="'+name+'"]').forEach(function(e){
      if(soft&&e.dataset.t)return;
      if(e.type==='radio')e.checked=e.value===String(val);
      else if(e.type==='checkbox')e.checked=val===true||val==='1';
      else e.value=typeof val==='number'?String(val).replace('.',','):val;
    });
  }
  function form(calc){
    var f=$('#calc'),q=new URLSearchParams(location.search);
    q.forEach(function(v,k){
      var e=f.elements[k];if(!e)return;
      if(!e.tagName&&!$$('[name="'+k+'"]',f).some(function(o){return o.value===v}))return;
      if(e.tagName==='SELECT'&&!$$('option',e).some(function(o){return o.value===v}))return;
      set(k,v);if(e.dataset)e.dataset.t='1';
    });
    function run(){try{calc(read(f))}catch(e){console.error(e)}}
    f.addEventListener('input',function(e){if(e.target.dataset)e.target.dataset.t='1';run()});
    f.addEventListener('change',run);
    f.addEventListener('submit',function(e){e.preventDefault()});
    run();return run;
  }
  function link(){
    var f=$('#calc'),p=new URLSearchParams(last&&last.q||'');
    if(f&&!String(p))$$('input,select',f).forEach(function(e){
      if(!e.name||e.closest('[hidden]'))return;
      if(e.type==='radio'){if(e.checked)p.set(e.name,e.value)}
      else if(e.type==='checkbox'){if(e.checked!==e.defaultChecked)p.set(e.name,e.checked?'1':'0')}
      else if(e.value!=='')p.set(e.name,e.value);
    });
    var c=$('link[rel=canonical]').href;return c+(String(p)?'?'+p:'');
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-act]');
    if(b){
      if(b.dataset.act==='print'){track('save_pdf');window.print()}
      if(b.dataset.act==='share'&&last){
        var t=document.title.split(' | ')[0]+'\n'+last.cap+': '+$('.sign .total').textContent+'\n'+(last.rows||[]).map(function(r){return r[0]+': '+r[1]}).join('\n');
        var u=link(),native=navigator.share&&matchMedia('(pointer:coarse)').matches;
        track('share',{method:native?'native':'copy',content_type:'calculator'});
        if(native)navigator.share({text:t,url:u}).catch(function(){});
        else{var l=$('span',b),o='Поділитись';navigator.clipboard.writeText(t+'\n'+u).then(function(){l.textContent='Скопійовано'},function(){l.textContent='Не вдалось'}).then(function(){setTimeout(function(){l.textContent=o},1800)})}
      }
    }
    var m=$('.menu');if(m&&m.open&&!m.contains(e.target))m.open=false;
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){var m=$('.menu');if(m&&m.open){m.open=false;$('summary',m).focus()}}});
  var mini=$('.mini'),sg=$('.sign');
  if(mini&&sg&&window.IntersectionObserver)new IntersectionObserver(function(x){mini.classList.toggle('on',!x[0].isIntersecting)},{threshold:.15}).observe(sg);
  if('serviceWorker' in navigator)addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})});

  var yr=$('#yr');if(yr)yr.textContent=new Date().getFullYear(); // рік у футері
  window.T={$:$,$$:$$,fmt:fmt,uah:uah,esc:esc,toNum:toNum,json:getJSON,rates:rates,fuel:fuel,show:show,form:form,set:set,read:read,track:track,mine:mine,setMine:setMine,auto:auto};
})();
