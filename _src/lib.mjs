import fs from 'fs';
const ICONS='/home/claude/work/node_modules/@tabler/icons/icons/outline/';
const cacheFile=new URL('./icons.json',import.meta.url);
let cache=fs.existsSync(cacheFile)?JSON.parse(fs.readFileSync(cacheFile)):{};
export function icon(n){
  if(!cache[n]){
    const s=fs.readFileSync(ICONS+n+'.svg','utf8');
    cache[n]=s.replace(/<!--[\s\S]*?-->/,'').replace(/^[\s\S]*?<svg[^>]*>/,'').replace('</svg>','').replace(/\s*\n\s*/g,'').replace(/<path stroke="none"[^>]*>/,'');
    fs.writeFileSync(cacheFile,JSON.stringify(cache,null,1));
  }
  return `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${cache[n]}</svg>`;
}
export const field=(label,name,val,o={})=>{
  const id='i-'+name;
  return `<div class="f"${o.id?` id="${o.id}"`:''}${o.hidden?' hidden':''}><label for="${id}">${label}</label><span class="in${o.unit?(o.unit.length>5?' u2':' u1'):''}"><input type="text" id="${id}" name="${name}" value="${val}" inputmode="${o.mode||'decimal'}" autocomplete="off"${o.hint?` aria-describedby="${id}-h"`:''}>${o.unit?`<span>${o.unit}</span>`:''}</span>${o.hint?`<p class="hint" id="${id}-h">${o.hint}</p>`:''}</div>`};
export const select=(label,name,opts,val,o={})=>`<div class="f"${o.id?` id="${o.id}"`:''}><label for="i-${name}">${label}</label><select id="i-${name}" name="${name}">${opts.map(([v,t])=>`<option value="${v}"${v===val?' selected':''}>${t}</option>`).join('')}</select>${o.hint?`<p class="hint">${o.hint}</p>`:''}</div>`;
export const seg=(label,name,opts,val,o={})=>`<fieldset class="f"${o.id?` id="${o.id}"`:''}${o.hidden?' hidden':''}><legend>${label}</legend><div class="seg${opts.length===4?(o.w<=80?" c4":" c2"):""}"${o.w&&opts.length!==4?` style="--w:${o.w}px"`:''}>${opts.map(([v,t])=>`<label><input type="radio" name="${name}" value="${v}"${v===val?' checked':''}><span>${t}</span></label>`).join('')}</div>${o.hint?`<p class="hint">${o.hint}</p>`:''}</fieldset>`;
export const tabs=(label,name,opts,val)=>`<fieldset class="tabs"><legend class="vh">${label}</legend>${opts.map(([v,t])=>`<label><input type="radio" name="${name}" value="${v}"${v===val?' checked':''}><span>${t}</span></label>`).join('')}</fieldset>`;
export const check=(name,t,small,on)=>`<label class="chk"><input type="checkbox" name="${name}"${on?' checked':''}><span>${t}${small?`<small>${small}</small>`:''}</span></label>`;
export const date=(label,name,val)=>`<div class="f"><label for="i-${name}">${label}</label><input type="date" id="i-${name}" name="${name}" value="${val}"></div>`;
export const two=(a,b)=>`<div class="two">${a}${b}</div>`;
export const table=(head,rows,num=[])=>`<div class="tw"><table><thead><tr>${head.map((h,i)=>`<th${num.includes(i)?' class="n"':''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td${num.includes(i)?' class="n"':''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
export const faq=a=>a.map(([q,t])=>`<details><summary>${q}</summary><p>${t}</p></details>`).join('');
export const num=(n,d=0)=>new Intl.NumberFormat('uk-UA',{maximumFractionDigits:d}).format(n);
