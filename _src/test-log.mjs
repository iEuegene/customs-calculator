// Перевірка формул журналу: node _src/test-log.mjs
import assert from 'assert';import fs from 'fs';import vm from 'vm';
vm.runInThisContext(fs.readFileSync(new URL('../assets/js/logcalc.js',import.meta.url),'utf8'));
const L=globalThis.LOG;let n=0;
const e=(date,odo,litres,lvl=1,o={})=>({id:'t'+n++,date,odo,litres,lvl,fuel:'a95',...o});
const r=x=>Math.round(x*10)/10,C=(a,t=50)=>L.calc(a,t);
// від повного до повного, посередині долив без рівня: на середню він не впливає
const base=[e('2027-01-10',84200,40),e('2027-01-18',84520,20,null),e('2027-01-25',84900,36),e('2027-02-05',85400,45)];
let c=C(base);
assert.equal(r(c.iv[2].use),9);assert.equal(r(c.avg.use),8.4);assert.equal(c.avg.err,0);assert.ok(c.avg.ready);assert.equal(c.diff,null);
assert.equal(r(C([...base].reverse()).avg.use),8.4);assert.equal(C(base.slice(0,1)).avg.use,null);
// лише пробіг і літри, рівень не вказано
const two=[e('2027-01-01',1000,20,null),e('2027-01-05',1250,20,null),e('2027-01-12',1900,52,null)];
c=C(two.slice(0,2));assert.equal(r(c.avg.use),8);assert.ok(!c.avg.ready);assert.equal(c.avg.left,584);c=C(two);assert.equal(r(c.avg.use),8);assert.ok(c.avg.ready);
// водій тримає пів бака і доливає потроху: рівні однакові, об'єм бака не важить
const half=[e('2027-01-01',1000,20,.5),e('2027-01-05',1250,20,.5),e('2027-01-09',1500,20,.5),e('2027-01-13',1750,20,.5)];
c=C(half);assert.equal(r(c.avg.use),8);assert.equal(r(C(half,70).avg.use),8);assert.ok(c.avg.ready);
c=C(half.slice(0,2));assert.equal(r(c.avg.use),8);assert.ok(!c.avg.ready);assert.equal(c.avg.left,167);
// рівні різні: 3/4 -> 1/2 при баку 50 л це ще 12,5 л витрачених
c=C([e('2027-01-01',1000,20,.75),e('2027-01-08',1700,43.5,.5)]);assert.equal(r(c.avg.use),8);assert.ok(c.avg.ready);
// рівень у літрах: об'єм бака не потрібен, точність краща
const lit=[e('2027-01-01',1000,20,null,{left:30}),e('2027-01-08',1400,27,null,{left:25})];
c=C(lit);assert.equal(r(c.avg.use),8);assert.equal(C(lit,80).avg.use,c.avg.use);assert.equal(c.avg.err,.75);assert.ok(c.avg.ready);
assert.equal(C([lit[0],{...lit[1],odo:1150}]).avg.left,50);
// змішано: спершу стрілка, потім літри
c=C([e('2027-01-01',1000,20,.5),e('2027-01-09',1700,51,null,{left:20})]);assert.equal(r(c.avg.use),8);assert.equal(r(c.avg.err),.9);
assert.equal(L.clean({...lit[0],lvl:.5}).lvl,null);assert.equal(L.clean({...lit[0],left:'<b>',lvl:.5}).left,null);
// помилка стрілки посередині на середню не впливає
c=C([half[0],{...half[1],lvl:.75},half[2],half[3]]);assert.equal(r(c.avg.use),8);
// короткий долив після 60 км не ламає рахунок і не лякає людину
c=C([...half,e('2027-01-14',1810,12.5,.75)]);assert.ok(!c.iv[3].odd);
// описка в пробігу видна одразу
assert.ok(C([half[0],e('2027-01-05',10250,20,.5)]).iv[0].odd);assert.ok(C([half[0],e('2027-01-05',1010,60,.5)]).iv[0].odd);
assert.ok(!C([half[0],e('2027-01-05',10250,20,.5,{ok:true})]).iv[0].odd);
// пропущений запис обриває відрізок, далі рахунок від нього
c=C([...base,e('2027-02-20',86400,30,1,{missed:true}),e('2027-03-01',86900,40)]);assert.equal(c.iv.length,4);assert.equal(r(c.iv[3].use),8);
// середня за останні 1500 км
const many=[e('2027-01-01',1000,40)];for(let i=1;i<=7;i++)many.push(e('2027-02-0'+i,1000+i*500,i<3?100:40));assert.equal(r(C(many).avg.use),8);
assert.ok(L.check(e('2027-02-10',85000,30),base));assert.ok(L.check(e('2027-01-20',85500,30),base));assert.equal(L.check(e('2027-02-10',85900,30),base),'');
assert.equal(L.clean({date:'x'}),null);assert.equal(L.clean({...base[0],odo:'<i>'}),null);
assert.equal(L.clean({...base[0],lvl:undefined,full:true}).lvl,1);assert.equal(L.clean({...base[0],lvl:undefined,full:false}).lvl,null);assert.equal(L.clean({...base[0],lvl:.6}).lvl,null);
console.log('Журнал: усі перевірки пройдено');
