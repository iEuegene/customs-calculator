(function(){
  // [днів, назва, ціна]
  var V={
    HU:{n:'Угорщина',c:'HUF',s:'Ft',y:{2026:[[1,'1 день',5550],[10,'10 днів',6900],[30,'місяць',11170],[365,'рік',61760]],2027:[[1,'1 день',5630],[10,'10 днів',6990],[30,'місяць',11320],[365,'рік',62560]]}},
    SK:{n:'Словаччина',c:'EUR',s:'€',p:[[1,'1 день',8.1],[10,'10 днів',10.8],[30,'30 днів',17.1],[365,'рік',90]]},
    CZ:{n:'Чехія',c:'CZK',s:'Kč',p:[[1,'1 день',230],[10,'10 днів',300],[30,'30 днів',480],[365,'рік',2570]]},
    AT:{n:'Австрія',c:'EUR',s:'€',y:{2026:[[1,'1 день',9.6],[10,'10 днів',12.8],[60,'2 місяці',32],[365,'рік',106.8]],2027:[[1,'1 день',9.8],[10,'10 днів',13],[60,'2 місяці',32.6],[365,'рік',108.9]]}},
    RO:{n:'Румунія',c:'RON',s:'lei',e:{e:[20,27,43,68,228],6:[22,30,48,76,254],5:[26,35,55,87,292],3:[29,39,62,99,330]}},
    SI:{n:'Словенія',c:'EUR',s:'€',p:[[7,'7 днів',16],[30,'місяць',32],[365,'рік',117.5]]},
    BG:{n:'Болгарія',c:'EUR',s:'€',p:[[1,'1 день',5.3],[7,'7 днів',10],[30,'місяць',19.9],[365,'рік',64.5]]},
    CH:{n:'Швейцарія',c:'CHF',s:'CHF',p:[[365,'рік',40]]},
    // Перебування понад 180 днів: перші 180 за 85 €, наступний період, навіть неповний, ще 180 €
    MD:{n:'Молдова',c:'EUR',s:'€',p:[[180,'180 днів',85],[90,'90 днів',45],[30,'30 днів',16],[15,'15 днів',8],[7,'7 днів',4]],long:[[366,'понад 180 днів',265]]}
  },R=null;
  function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  var a=new Date();a.setDate(a.getDate()+7);var b=new Date(a);b.setDate(b.getDate()+7);
  T.set('d1',iso(a));T.set('d2',iso(b));
  // найдешевше покриття потрібних днів
  function best(days,p){
    var memo={};
    function go(i){
      if(i>=days.length)return {c:0,l:[]};if(memo[i])return memo[i];
      var r=null;p.forEach(function(x){var j=i;while(j<days.length&&days[j]<days[i]+x[0])j++;var n=go(j),c=n.c+x[2];if(!r||c<r.c-1e-9)r={c:c,l:[x[1]].concat(n.l)}});
      return memo[i]=r;
    }
    return go(0);
  }
  function calc(v){
    T.$('#f-euro').hidden=!v.cRO;
    if(!R)return;
    V.RO.p=V.RO.e[v.euro].map(function(x,i){return [[1,10,30,60,365][i],['1 день','10 днів','30 днів','60 днів','рік'][i],x]});
    var p1=v.d1.split('-'),p2=v.d2.split('-'),n=Math.round((Date.UTC(p2[0],p2[1]-1,p2[2])-Date.UTC(p1[0],p1[1]-1,p1[2]))/864e5);
    if(!(n>=0)||n>365){T.show({cap:'Перевірте дати',total:'–',rows:[],note:'Повернення має бути не раніше виїзду, поїздка не довша за рік.'});return}
    var days=[];if(v.kind==='transit')days=n?[0,n]:[0];else for(var i=0;i<=n;i++)days.push(i);
    var sum=0,rows=[];
    Object.keys(V).forEach(function(k){
      if(!v['c'+k])return;var o=V[k],r=best(days,o.long&&days.length>180?o.long:o.y?(+p1[0]<=2026?o.y[2026]:o.y[2027]):o.p),u=r.c*(R[o.c]||0),g={};
      r.l.forEach(function(x){g[x]=(g[x]||0)+1});sum+=u;
      rows.push([o.n,T.uah(u),Object.keys(g).map(function(x){return (g[x]>1?g[x]+' × ':'')+x}).join(' + ')+', '+T.fmt(r.c,2)+' '+o.s]);
    });
    if(!rows.length){T.show({cap:'Оберіть країни',total:T.uah(0),rows:[]});return}
    T.show({cap:'Віньєтки разом',total:T.uah(sum),rows:rows,note:R.live?'Курс НБУ на '+R.date+'. Банк спише за своїм курсом, зазвичай на 1–3% дорожче.':'Курс НБУ зараз недоступний, взято приблизний.'});
  }
  var run=T.form(calc);T.rates().then(function(m){R=m;run()});
})();
