(function(){
  function dia(w,h,r){return r*25.4+2*w*h/100}
  function sg(n,d){var q=Math.pow(10,d||0);n=Math.round(n*q)/q;return (n>0?'+':n<0?'−':'')+T.fmt(Math.abs(n),d)}
  function wheel(x,D,rim,c,l){var s=.34,r=D*s/2,y=238-r;return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#26334D"/><circle cx="'+x+'" cy="'+y+'" r="'+rim*25.4*s/2+'" fill="#fff" stroke="'+c+'" stroke-width="5"/><text x="'+x+'" y="'+(y-3)+'" text-anchor="middle" font-family="Overpass,sans-serif" font-weight="800" font-size="18" fill="#14223B">'+l+'</text><text x="'+x+'" y="'+(y+18)+'" text-anchor="middle" font-family="Overpass,sans-serif" font-weight="600" font-size="14" fill="#53617A">'+T.fmt(D)+' мм</text>'}
  T.form(function(v){
    var A=dia(+v.aw,+v.ah,+v.ar),B=dia(+v.bw,+v.bh,+v.br),d=(B-A)/A*100,na=v.aw+'/'+v.ah+' R'+v.ar,nb=v.bw+'/'+v.bh+' R'+v.br,ab=Math.abs(d);
    var side=v.bw*v.bh/100;
    T.show({cap:na+' проти '+nb,total:sg(d,1)+'%',rows:[
      ['Діаметр',T.fmt(B)+' мм','Було '+T.fmt(A)+', різниця '+sg(B-A)+' мм'],
      ['Кліренс',sg((B-A)/2)+' мм'],
      ['На спідометрі 100 км/год',T.fmt(100*B/A,1)+' км/год','Реальна швидкість'],
      ['Висота боковини',T.fmt(side)+' мм','Було '+T.fmt(v.aw*v.ah/100)+' мм']],
      note:(ab<=1.5?'Діаметри майже однакові, заміна безпечна для спідометра.':ab<=3?'У межах допустимих 3%.':'Різниця більша за 3%, такий розмір краще не ставити.')+(side<90?' Боковина низька, бережіть диски на ямах.':'')});
    T.$('#svg').innerHTML='<path d="M10 239H510" stroke="#8492AA" stroke-width="2"/>'+wheel(135,A,+v.ar,'#8492AA',na)+wheel(385,B,+v.br,'#0B4DA2',nb);
    var L=[];
    for(var r=+v.ar-1;r<=+v.ar+2;r++)for(var up=r-v.ar,w=+v.aw-(up<0?10:up?0:10),wm=+v.aw+(up<0?0:up?up*10+10:20);w<=wm;w+=10)for(var h=30;h<=80;h+=5){if(r<13||w<155||(r==+v.ar&&w==+v.aw&&h==+v.ah))continue;var D=dia(w,h,r),p=(D-A)/A*100,sd=w*h/100;if(Math.abs(p)<=1.5&&sd>=80)L.push([w,h,r,D,p])}
    L.sort(function(a,b){return (Math.abs(a[4])+Math.abs(a[0]-v.aw)*.03)-(Math.abs(b[4])+Math.abs(b[0]-v.aw)*.03)});
    T.$('#altfor').textContent=na;
    T.$('#altrows').innerHTML=L.slice(0,8).map(function(x){return '<tr><td><b>'+x[0]+'/'+x[1]+' R'+x[2]+'</b></td><td class="n">'+T.fmt(x[3])+' мм</td><td class="n">'+sg(x[4],1)+'%</td><td class="n">'+sg((x[3]-A)/2)+' мм</td></tr>'}).join('')||'<tr><td colspan="4">Близьких за діаметром розмірів немає.</td></tr>';
  });
})();
