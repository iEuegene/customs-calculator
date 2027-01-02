(function(){
  var D=[],A=null,q=T.$('#q'),s=T.$('#s'),K=['a96','a95','a92','dt','lpg'];
  function c(x){return '<td class="n">'+(x?x.toFixed(2).replace('.',','):'–')+'</td>'}
  function draw(){
    var t=q.value.trim().toLowerCase(),k=s.value;
    var r=D.filter(function(n){return n.name.toLowerCase().indexOf(t)>-1}).sort(function(a,b){return (a[k]||999)-(b[k]||999)});
    T.$('#rows').innerHTML=(t?'':'<tr class="hit"><td>Середня по мережах</td>'+K.map(function(x){return c(A[x])}).join('')+'</tr>')+r.map(function(n){return '<tr><td>'+T.esc(n.name)+'</td>'+K.map(function(x){return c(n[x])}).join('')+'</tr>'}).join('')+(r.length?'':'<tr><td colspan="6">Такої мережі в переліку немає. Спробуйте коротшу назву.</td></tr>');
  }
  T.fuel().then(function(f){
    // Сервер уже вписав таблицю (functions/palyvo.js): збій API не привід її стирати
    if(!f.live&&T.$('#rows tr.hit'))return;
    if(!f.live){T.$('#updated').textContent='Не вдалося отримати ціни. Оновіть сторінку за кілька хвилин.';T.$('#rows').innerHTML='';return}
    D=f.networks;A=f;var v=D.map(function(n){return n.a96}).filter(Boolean);A.a96=v.reduce(function(a,b){return a+b},0)/v.length;
    function u(k){return A[k].toFixed(2).replace('.',',')+' грн'}
    T.$('#updated').textContent='Середня ціна А-95 на '+f.updated+': '+u('a95')+' за літр, дизеля '+u('dt')+', газу '+u('lpg')+'. Мереж у таблиці: '+D.length+'.';draw();
    q.addEventListener('input',draw);s.addEventListener('change',draw);
  });
})();
