(function(){
  var BL=660,PM={2026:3328,2027:3691},now=new Date().getFullYear();
  if(now>=2027)T.set('ry','2027');
  T.form(function(v){
    var first=v.kind==='first';
    var e=v.cert==='e',bl=e?0:BL;T.$('#f-first').hidden=!first;T.$('#f-sale').hidden=first;T.$('#f-plates').hidden=first;T.$('#f-own').hidden=first||+v.ry<2027;
    if(first){
      var pm=PM[v.ry],k=v.ev?0:v.price<=165*pm?.03:v.price<=290*pm?.04:.05,p=v.price*k;
      T.show({cap:'Платить власник',total:T.uah(p+700+bl),rows:[['Пенсійний збір',T.uah(p),v.ev?'Електромобілі звільнені':T.fmt(k*100)+'% від вартості'],['Послуги сервісного центру',T.uah(700+bl),'Орієнтовно, як за перереєстрацію з номерами']],note:'Митні платежі сюди не входять, їх рахує <a href="/rozmytnennia-avto" style="color:inherit">калькулятор розмитнення</a>.'});
      return;
    }
    var pl=v.plates==='new'?350:0,buy=350+bl+pl,fast=+v.ry>=2027&&v.own==='short',pit=fast||v.sale==='3'?.18:v.sale==='2'?.05:0,w=pit?.05:0,tax=v.price*(pit+w);
    var rows=[['Адміністративна послуга',T.uah(350)],['Бланк свідоцтва',T.uah(bl),e?'Електронне без бланка':'']];
    if(pl)rows.push(['Номерний знак',T.uah(350)]);
    rows.push(['Податок продавця',T.uah(tax),tax?T.fmt(pit*100)+'% ПДФО і 5% військового збору'+(fast&&v.sale!=='3'?', бо менше 183 днів у власності':''):'Перший продаж за рік без податку']);
    T.show({cap:'Платить покупець',total:T.uah(buy),rows:rows,note:tax?'Продавець після податку отримає '+T.uah(v.price-tax)+'.':+v.ry<2027?'З 2027 року без податку можна буде продати лише авто, яке у власності від 183 днів.':''});
  });
})();
