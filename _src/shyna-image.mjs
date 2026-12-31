// Картинка "Що написано на шині" для /indeksy-shyn. Друкує HTML, з якого знімають assets/markuvannia-shyny.png (1080x1500).
import fs from 'fs';import vm from 'vm';
const window={};vm.runInNewContext(fs.readFileSync(new URL('../assets/js/mark.js',import.meta.url),'utf8'),{window});
const M=window.MARK,font=fs.readFileSync(new URL('../assets/fonts/overpass-latin.woff2',import.meta.url)).toString('base64'),cyr=fs.readFileSync(new URL('../assets/fonts/overpass-cyrillic.woff2',import.meta.url)).toString('base64');
const L=[['w','205','Ширина шини, мм'],['h','55','Висота боковини, % від ширини'],['r','R16','Діаметр диска в дюймах'],['li','91','Навантаження: до 615 кг на шину'],['si','V','Швидкість: до 240 км/год'],['dot','DOT 3523','Випущена у 35-й тиждень 2023 року'],['xl','EXTRA LOAD','Посилена шина, скорочено XL'],['ms','M+S','Болото і сніг, за заявою виробника'],['snow','Сніжинка','Зчеплення на снігу перевірене тестом'],['as','ALL SEASON','Всесезонна'],['rot','ROTATION','Напрямок обертання']];
const {svg,box}=M.ring(M.EX),ns=L.map(([k],i)=>{const a=k==='dot'?box.dot[1]-6:k==='snow'?box.snow[1]+3:(box[k][0]+box[k][1])/2,[x,y]=M.P(272,a).split(' ');return `<circle cx="${x}" cy="${y}" r="11.5" fill="#FFC928"/><text x="${x}" y="${+y+5}" style="fill:#14223B;font-size:14px">${i+1}</text>`}).join('');
console.log(`<!DOCTYPE html><meta charset="utf-8"><style>
@font-face{font-family:O;src:url(data:font/woff2;base64,${font});font-weight:100 900}@font-face{font-family:O;src:url(data:font/woff2;base64,${cyr});font-weight:100 900;unicode-range:U+400-45F,U+490-491,U+2116}
*{box-sizing:border-box}body{margin:0;width:1080px;height:1500px;background:#EEF2F7;font-family:O;color:#14223B;padding:44px 60px 0}
h1{font-size:58px;font-weight:800;margin:0 0 22px;line-height:1.1;text-align:center}svg{display:block;width:750px;height:750px;margin:0 auto 18px}
text{font-weight:800;text-anchor:middle;fill:#fff}.dim text{fill:#6F7E99}.hit{fill:transparent}.ln{fill:none;stroke:#fff;stroke-linejoin:round;stroke-linecap:round}
ol{list-style:none;margin:0;padding:0}li{display:grid;grid-template-columns:44px 240px 1fr;align-items:center;font-size:29px;line-height:46px}
i{font:800 21px/32px O;width:32px;height:32px;border-radius:50%;background:#FFC928;text-align:center;padding-top:2px}b{font-weight:800}
footer{position:absolute;left:0;top:1428px;width:1080px;height:72px;background:#0B4DA2;color:#fff;font-size:30px;font-weight:700;line-height:76px;text-align:center}</style>
<h1>Що написано на шині</h1><svg viewBox="-94 16 628 628">${M.wheel()}${svg}${ns}</svg><ol>${L.map((l,i)=>`<li><i>${i+1}</i><b>${l[1]}</b><span>${l[2]}</span></li>`).join('')}</ol><footer>rozmytnennya.com.ua/indeksy-shyn</footer>`);
