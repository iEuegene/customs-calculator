(function(){
  // Старі посилання "Поділитись" вели на головну, коли калькулятор розмитнення жив тут.
  if(/[?&](cost|volume|battery)=/.test(location.search)){location.replace('/rozmytnennia-avto'+location.search);return}
  // Цифри вже вписав сервер (functions/index.js). Запасними значеннями їх не затираємо.
  function put(k,t,off){T.$$('[data-live="'+k+'"]').forEach(function(e){if(off&&e.textContent!=='…')return;e.textContent=t;if(off)e.nextElementSibling.textContent+=', орієнтовно'})}
  T.rates().then(function(r){put('eur',T.fmt(r.EUR,2)+' грн',!r.live)});
  T.fuel().then(function(f){put('a95',T.fmt(f.a95,2)+' грн',!f.live);var m=T.mine();put('km100',T.uah(m?f[m.fuel]*m.use:f.a95*8),!f.live);if(m)T.$$('[data-live=km100]').forEach(function(e){e.nextElementSibling.textContent='100 км, ваші '+T.fmt(m.use,1)+' л'})});
})();
