// Перевірка формул журналу: node _src/test-log.mjs
import assert from 'assert';import fs from 'fs';import vm from 'vm';
vm.runInThisContext(fs.readFileSync(new URL('../assets/js/logcalc.js',import.meta.url),'utf8'));
const L=globalThis.LOG;let n=0;
const e=(date,odo,litres,full=true,o={})=>({id:'t'+n++,date,odo,litres,full,fuel:'a95',...o});
const r=x=>Math.round(x*10)/10;
const base=[e('2027-01-10',84200,40),e('2027-01-18',84520,20,false),e('2027-01-25',84900,36),e('2027-02-05',85400,45)];
let c=L.calc(base);
assert.deepEqual(c.iv.map(x=>r(x.use)),[8,9]);assert.equal(r(c.avg.use),8.4);assert.equal(c.diff,null);
assert.equal(r(L.calc([...base].reverse()).avg.use),8.4);
assert.equal(L.calc(base.slice(0,2)).avg.use,null);
// пропущений запис обриває інтервал, повний бак стає новим стартом
c=L.calc([...base,e('2027-02-20',86400,30,true,{missed:true}),e('2027-03-01',86900,40)]);
assert.deepEqual(c.iv.map(x=>r(x.use)),[8,9,8]);assert.ok(c.diff<0);
c=L.calc([...base,e('2027-02-20',86000,30,false,{missed:true}),e('2027-03-01',86900,40)]);assert.equal(c.iv.length,2);
// незвична цифра чекає підтвердження
const odd=e('2027-02-06',85450,10);
c=L.calc([...base,odd]);assert.ok(c.iv[2].odd);assert.equal(c.avg.n,2);
odd.ok=true;assert.equal(L.calc([...base,odd]).avg.n,3);
// у середній лише останні п'ять
const many=[e('2027-01-01',1000,40)];for(let i=1;i<=7;i++)many.push(e('2027-02-0'+i,1000+i*500,i<3?100:40));
assert.equal(r(L.calc(many).avg.use),8);
assert.ok(L.check(e('2027-02-10',85000,30),base));assert.ok(L.check(e('2027-01-20',85500,30),base));assert.equal(L.check(e('2027-02-10',85900,30),base),'');
assert.equal(L.check({...base[1],litres:25},base),'');
assert.equal(L.clean({date:'x'}),null);assert.equal(L.clean({...base[0],id:'<b>',odo:'<i>'}),null);
console.log('Журнал: усі перевірки пройдено');
