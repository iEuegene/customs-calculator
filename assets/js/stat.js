// Google Analytics 4 через GTM. Цифри з калькуляторів і параметри посилань "Поділитись" сюди не передаємо, це обіцяно в політиці конфіденційності.
(function(){
  var L=window.dataLayer=window.dataLayer||[],P=location.pathname,tool=P.replace(/^\/|\.html$/g,'')||'home';
  function gtag(){L.push(arguments)}
  // Рекламні cookie вимкнені всюди, аналітичні вимкнені в ЄЕЗ, Британії і Швейцарії. Перед AdSense тут потрібен банер згоди.
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH']});
  // З адреси лишаємо тільки мітки реклами.
  function clean(u){
    var a=new URL(u),q=new URLSearchParams();
    a.searchParams.forEach(function(v,k){if(/^(utm_[a-z_]+|gclid|gbraid|wbraid|dclid|fbclid|srsltid)$/.test(k))q.append(k,v)});
    return a.origin+a.pathname+(String(q)?'?'+q:'');
  }
  var ref=document.referrer,set={page_location:clean(location.href),allow_google_signals:false,allow_ad_personalization_signals:false};
  if(ref.indexOf(location.origin+'/')===0)set.page_referrer=clean(ref);
  gtag('set',set);
  gtag('js',new Date());
  window.track=function(name,p){p=p||{};p.tool=tool;gtag('event',name,p)};
  // Тестові адреси *.pages.dev і локальні копії статистику не псують.
  if(location.hostname==='rozmytnennya.com.ua'){
    L.push({'gtm.start':Date.now(),event:'gtm.js'});
    var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id=GTM-NFQVJDS6';document.head.appendChild(s);
  }

  // Розрахунок рахуємо раз за перегляд: людина змінила поле і отримала число. Саме відкриття сторінки чи посилання не рахуємо.
  var f=document.getElementById('calc'),tm,sent;
  function used(){
    if(sent)return;clearTimeout(tm);
    tm=setTimeout(function(){var t=document.querySelector('.sign .total');if(!sent&&t&&/\d/.test(t.textContent)){sent=true;window.track('calculator_use')}},1500);
  }
  if(f){f.addEventListener('input',used);f.addEventListener('change',used)}

  // Повідомлення про аналітику, показуємо один раз: до кнопки або поки людина не побачила його 5 секунд. На тестових адресах аналітики немає, тож і повідомлення не треба.
  if(location.hostname!=='rozmytnennya.com.ua')return;
  var KEY='stat_notice';
  function seen(){try{localStorage.setItem(KEY,'1')}catch(e){}}
  try{if(localStorage.getItem(KEY)||P==='/privacy')return}catch(e){return}
  var n=document.createElement('div');n.className='notice';n.setAttribute('role','region');n.setAttribute('aria-label','Повідомлення про аналітику');
  n.innerHTML='<p>Ми рахуємо відвідування сайту через Google Analytics. Те, що ви вводите в калькулятори, туди не потрапляє. <a href="/privacy#analityka">Докладніше</a></p><button type="button" class="btn">Зрозуміло</button>';
  n.querySelector('button').addEventListener('click',function(){seen();n.remove()});
  document.body.appendChild(n);
  setTimeout(function(){if(document.visibilityState==='visible')seen();else document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')seen()})},5000);
})();
