// Збірка: node _src/build.mjs. Генерує *.html, sitemap.xml у корінь репозиторію.
import fs from 'fs';import path from 'path';import crypto from 'crypto';import {fileURLToPath} from 'url';
import {icon} from './lib.mjs';import {pages} from './pages.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')+'/';
const SITE='https://rozmytnennya.com.ua/';
// lastmod міняється лише тоді, коли змінився зміст самої сторінки, а не меню чи версія стилів.
const TODAY=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Kyiv'}).format(new Date());
const lmFile=root+'_src/lastmod.json',lm=fs.existsSync(lmFile)?JSON.parse(fs.readFileSync(lmFile)):{};
for(const p of pages){if(p.noindex)continue;const k=p.slug||'index',h=crypto.createHash('md5').update([p.title,p.desc,p.h1,p.lead,p.form,p.body,p.under,p.text].join('|')).digest('hex').slice(0,10);if(!lm[k]||lm[k].h!==h)lm[k]={h,d:TODAY}}
fs.writeFileSync(lmFile,JSON.stringify(lm,null,1)+'\n');
const mod=p=>lm[p.slug||'index'].d,DATE=Object.values(lm).map(x=>x.d).sort().pop();
// SALT міняємо, коли за старою адресою в кешах застряг не той файл.
const SALT='2';
const v=f=>'/'+f+'?v='+crypto.createHash('md5').update(SALT).update(fs.readFileSync(root+f)).digest('hex').slice(0,8);
const tools=pages.filter(p=>p.group);
const GROUPS=['Купівля й оформлення','Паливо і поїздки','Шини, акумулятор, одиниці'];
const href=p=>p.slug?'/'+p.slug:'/';
const list=cur=>`<div class="groups">${GROUPS.map(g=>`<div><h3>${g}</h3><ul>${tools.filter(p=>p.group===g).map(p=>`<li><a href="${href(p)}"${p===cur?' aria-current="page"':''}>${icon(p.icon)}<span><b>${p.name}</b><small>${p.short}</small></span></a></li>`).join('')}</ul></div>`).join('')}</div>`;
const nav=['rozmytnennia-avto','palyvo','vidstan-mizh-mistamy','kamery-shvydkosti','shynnyi-kalkuliator'].map(s=>pages.find(p=>p.slug===s));
const AUTHOR={'@type':'Person','@id':SITE+'pro-sait#yevhen',name:'Євген',jobTitle:'Веб-розробник',url:SITE+'pro-sait'};
// Ціни на пальне і камери оновлюються щодня, у них своя дата в даних.
const dated=p=>!!p.group&&!['palyvo','kamery-shvydkosti'].includes(p.slug);
const dateUa=d=>new Date(d+'T12:00:00Z').toLocaleDateString('uk-UA',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).replace(' р.',' року');
function html(p){
  const url=SITE+p.slug,mini=!!p.sign;
  const C={'@context':'https://schema.org'},ld=[];
  if(!p.slug)ld.push({...C,'@type':'WebSite','@id':SITE+'#website',name:'Розмитнення.calc',url:SITE,inLanguage:'uk',publisher:{'@id':SITE+'#org'}});
  if(!p.slug||p.slug==='pro-sait')ld.push({...C,'@type':'Organization','@id':SITE+'#org',name:'Розмитнення.calc',url:SITE,logo:SITE+'icon-512.png',email:'info@rozmytnennya.com.ua',founder:AUTHOR});
  if(p.slug==='pro-sait')ld.push({...C,'@type':'AboutPage',url,name:p.h1,inLanguage:'uk',dateModified:mod(p),mainEntity:{'@id':SITE+'#org'}});
  if(p.group)ld.push({'@context':'https://schema.org','@type':'WebApplication',name:p.h1,url,inLanguage:'uk',applicationCategory:'UtilitiesApplication',operatingSystem:'Web',isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'UAH'},author:AUTHOR,...(dated(p)?{dateModified:mod(p)}:{})});
  if(p.slug)ld.push({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Головна',item:SITE},{'@type':'ListItem',position:2,name:p.name||p.h1,item:url}]});
  return `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${p.title}</title>
<meta name="description" content="${p.desc}">
${p.noindex?'<meta name="robots" content="noindex, follow">':`<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large">`}
<meta property="og:type" content="website"><meta property="og:locale" content="uk_UA"><meta property="og:site_name" content="Розмитнення.calc">
<meta property="og:title" content="${p.title}"><meta property="og:description" content="${p.desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.json"><link rel="describedby" type="text/markdown" href="/llms.txt"><meta name="theme-color" content="#0B4DA2">
<link rel="preload" href="/assets/fonts/overpass-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${v('assets/site.css')}">${p.head||''}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body${mini?' class="has-mini"':p.home?' class="home"':''}>
<header class="top"><div class="wrap">
<a class="brand" href="/"><i aria-hidden="true">UA</i>Розмитнення.calc</a>
<nav aria-label="Основне">${nav.map(n=>`<a href="${href(n)}"${n===p?' aria-current="page"':''}>${n.nav}</a>`).join('')}</nav>
<details class="menu"><summary>${icon('menu-2')}Інструменти</summary><div class="panel"><div class="wrap">${list(p)}</div></div></details>
</div></header>
<main>
<div class="wrap">
<div class="lead">${p.slug&&!p.noindex?`<p class="crumbs"><a href="/">Головна</a> / ${p.name||p.h1}</p>`:''}<h1>${p.h1}</h1>${p.lead?`<p>${p.lead}</p>`:''}</div>
${p.form?`<div class="tool"><form id="calc" autocomplete="off">${p.form}</form>
<div class="stick"><section class="sign${p.sign==='go'?' go':''}" id="result" aria-live="polite" aria-label="Результат"${p.mh?` style="--mh:${p.mh}px"`:''}><div><p class="cap">${p.cap||'Результат'}</p><p class="total">…</p><dl></dl><p class="note"></p><div class="acts"><button type="button" data-act="share">${icon('share-2')}<span>Поділитись</span></button><button type="button" data-act="print">${icon('printer')}<span>PDF</span></button></div></div></section>${p.under?`<p class="under">${p.under}</p>`:''}</div></div>`:''}
${p.body||''}
<div class="txt">${p.text||''}${p.group||p.slug==='pro-sait'?`<p class="hint" style="margin-top:20px">${[dated(p)||!p.group?`Сторінку оновлено ${dateUa(mod(p))}.`:'',p.group?'Автор: <a href="/pro-sait">Євген</a>.':''].filter(Boolean).join(' ')}</p>`:''}</div>
</div>
${p.home?'':`<section class="all" style="${p.noindex?'margin-top:20px':''}"><div class="wrap"><h2>Усі інструменти для водія</h2>${list(p)}</div></section>`}
</main>
<footer><div class="wrap"><span>© <span id="yr">${TODAY.slice(0,4)}</span> Розмитнення.calc</span><a href="/pro-sait">Про сайт і джерела даних</a><a href="/terms">Умови використання</a><a href="/privacy">Політика конфіденційності</a><a href="mailto:info@rozmytnennya.com.ua">info@rozmytnennya.com.ua</a></div></footer>
${mini?`<a class="mini${p.sign==='go'?' go':''}" href="#result"><span></span><b></b></a>`:''}
<script src="${v('assets/js/stat.js')}"></script><script src="${v('assets/app.js')}"></script>${(p.js||[]).map(j=>`<script src="${j.includes('leaflet')?'/'+j:v(j)}"></script>`).join('')}
</body>
</html>
`;}
// Тут люди йдуть платити чи записуватись на офіційний сайт, тому розрахунок лишаємо відкритим.
const NEWTAB=['vinietky','pereoformlennia-avto'];
const tabs=(p,h)=>NEWTAB.includes(p.slug)?h.replace(/<a href="(https?:\/\/[^"]+)" rel="noopener">/g,'<a href="$1" target="_blank" rel="noopener" title="Відкриється в новій вкладці">'):h;
for(const p of pages){const h=tabs(p,html(p));if(/[—«»]/.test(h))throw new Error('Заборонений символ: '+p.slug+' '+h.match(/.{30}[—«»].{30}/)?.[0]);if(/\$\{/.test(h))throw new Error('Непідставлена змінна: '+p.slug+' '+h.match(/.{30}\$\{.{30}/)?.[0]);fs.writeFileSync(root+(p.file||p.slug||'index')+'.html',h)}
fs.writeFileSync(root+'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.filter(p=>!p.noindex&&!p.nomap).map(p=>`  <url><loc>${SITE+p.slug}</loc><lastmod>${mod(p)}</lastmod></url>`).join('\n')+'\n</urlset>\n');
// llms.txt за специфікацією v2.1: https://llmstxt.org/
const item=p=>`- [${p.name||p.h1}](${SITE+p.slug}): ${p.desc}`;
const llms=`# Розмитнення.calc

> Безкоштовні калькулятори й довідкові дані для водіїв в Україні: розмитнення і переоформлення авто, ціни на пальне, відстані, камери швидкості, віньєтки, шини, акумулятор. Мова сайту українська, реєстрації немає.

Станом на ${DATE}. Суми орієнтовні: остаточну визначає митниця, сервісний центр МВС або продавець послуги. Сайт не є державним.

- Розрахунки виконує JavaScript у браузері. Формули, ставки, таблиці й відповіді на часті питання є в HTML кожної сторінки.
- Курс НБУ, ціни на пальне і перелік камер оновлюються щодня, тому поточні значення беріть зі сторінки, а не з цього файлу.
- Поля калькуляторів можна заповнити через адресу. Приклад: ${SITE}rozmytnennia-avto?fuel=diesel&volume=2000&year=2018&cy=2027&cost=12000&cur=EUR&origin=eu
- Зворотний розрахунок (максимальна ціна авто під бюджет разом із розмитненням): ${SITE}rozmytnennia-avto?m=budget&bud=12000&cur=EUR&fuel=petrol&volume=1600&year=2019&origin=eu
- Джерела і дати перевірки зібрані на сторінці "Про сайт".

${GROUPS.map(g=>`## ${g}\n\n${tools.filter(p=>p.group===g).map(item).join('\n')}`).join('\n\n')}

## Про сайт

${['pro-sait','terms','privacy'].map(x=>item(pages.find(p=>p.slug===x))).join('\n')}
`;
if(/[—«»]/.test(llms))throw new Error('Заборонений символ у llms.txt');
fs.writeFileSync(root+'llms.txt',llms);
console.log('Зібрано сторінок:',pages.length);
