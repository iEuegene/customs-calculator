(function(){
  // Напруга спокою і заряд: таблиця BCI для свинцевих АКБ, 26 °C. AGM і гель приблизно на 0,15 В вище.
  var V=[[11.89,0],[12.06,25],[12.24,50],[12.45,75],[12.65,100]];
  var K={wet:{d:0,u:'14,4–14,8 В',lo:.1,hi:.17},agm:{d:.15,u:'14,4–14,8 В',lo:.1,hi:.25},gel:{d:.15,u:'14,1–14,4 В',lo:.1,hi:.2}};
  var prev=null;
  function soc(u){
    if(u<=V[0][0])return 0;
    for(var i=1;i<V.length;i++)if(u<=V[i][0]){var a=V[i-1],b=V[i];return a[1]+(u-a[0])/(b[0]-a[0])*(b[1]-a[1])}
    return 100;
  }
  function volt(p){for(var i=1;i<V.length;i++)if(p<=V[i][1]){var a=V[i-1],b=V[i];return a[0]+(p-a[1])/(b[1]-a[1])*(b[0]-a[0])}return V[4][0]}
  function hours(h){var m=Math.round(h*4)*15;return m<60?m+' хв':Math.floor(m/60)+' год'+(m%60?' '+m%60+' хв':'')}
  T.form(function(v){
    var k=K[v.type],byV=v.how==='volt';
    T.$('#f-volt').hidden=!byV;T.$('#f-pct').hidden=byV;
    if(prev!==null&&prev!==v.ah&&v.ah){var a=Math.max(1,Math.round(v.ah/10));T.set('amp',a,true);v.amp=T.toNum(T.$('#i-amp').value)}
    prev=v.ah;
    if(window.AKBV&&AKBV.update){var ok=byV?v.volt>=5&&v.volt<13:v.pct<=100;AKBV.update({byV:byV,wet:v.type==='wet',u:byV?v.volt:ok?volt(v.pct)+k.d:null,p:ok?byV?soc(v.volt-k.d):v.pct:null})}
    if(!v.ah||!v.amp||(byV&&(v.volt<5||v.volt>16))||(!byV&&v.pct>100)){
      T.show({cap:'Перевірте дані',total:'–',rows:[],note:v.ah&&v.amp&&byV?'Калькулятор рахує 12-вольтові акумулятори, напруга має бути від 5 до 16 В.':'Потрібні ємність, заряд і струм.'});return}
    if(byV&&v.volt>=13){
      T.show({cap:'Поміряйте пізніше',total:T.fmt(v.volt,2)+' В',rows:[],note:'Таку напругу видно, коли працює двигун, підключене зарядне або їх щойно вимкнули. Зачекайте щонайменше 4 години і поміряйте ще раз.'});return}
    var p=byV?soc(v.volt-k.d):v.pct,need=v.ah*(100-p)/100,h=need*1.2/v.amp,r=v.amp/v.ah,n=[];
    var deep=p<=5,rec=T.fmt(Math.max(1,v.ah*(deep?.05:k.lo)),1);
    var rows=[['Заряд зараз',(byV?'≈ ':'')+T.fmt(p)+'%',p>=90?'Повний або майже повний':p>=60?'Краще підзарядити':p>25?'Час заряджати':'Глибокий розряд'],
      ['Бракує',T.fmt(need)+' А·год'],['Рекомендований струм',rec+' А',deep?'Для глибокого розряду, 5% ємності':'Десята частина ємності'],['Напруга заряду',k.u,'Не вище верхньої межі']];
    if(r>k.hi+.001)n.push('Струм завеликий для цієї ємності, поставте близько '+rec+' А.');
    else if(r<.04&&need)n.push('Струм малий: це безпечно, але довго.');
    if(byV&&v.volt<10.5)n.push('Напруга дуже низька. Можливо, замкнула банка, тоді зарядка не допоможе.');
    else if(deep)n.push('Поставте '+rec+' А і стежте, щоб корпус не грівся. Розряджений акумулятор швидко втрачає ємність.');
    if(p<=30)n.push('На морозі такий акумулятор може замерзнути. Замерзлий заряджати не можна.');
    if(p<90&&!n.length)n.push('Останні відсотки йдуть повільніше, тож може вийти на годину-дві довше.');
    if(p>=95)T.show({cap:'Заряджати не треба',total:'Повний',rows:rows,note:'Якщо авто все одно не заводиться, перевірте акумулятор під навантаженням, клеми і стартер.'});
    else T.show({cap:'Заряджати приблизно',total:hours(h),rows:rows,note:n.join(' ')});
  });
})();
