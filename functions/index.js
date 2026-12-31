// Вписує курс євро, ціну А-95 і вартість 100 км у HTML головної, щоб їх бачили боти й читачі без JS.
// Чого немає, лишається "…": його заповнить assets/js/home.js.
const KEY = 'rate-eur';
const HOUR = 3600e3;
const fmt = (n, d) => new Intl.NumberFormat('uk-UA', { minimumFractionDigits: 0, maximumFractionDigits: d }).format(n);

async function pull(env) {
  const r = await fetch('https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json', { signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error('nbu ' + r.status);
  const eur = +((await r.json()).find(x => x.cc === 'EUR') || {}).rate;
  if (!(eur > 0)) throw new Error('nbu format');
  await env.FUEL_KV.put(KEY, JSON.stringify({ eur, t: Date.now() }));
  return eur;
}

// Курс беремо з KV і оновлюємо у фоні, щоб сторінка не чекала на НБУ. Старший за добу курс не показуємо.
async function euro(context) {
  let c = null;
  try { c = JSON.parse(await context.env.FUEL_KV.get(KEY)); } catch (e) { /* візьмемо свіжий */ }
  const age = c && c.eur > 0 ? Date.now() - c.t : Infinity;
  if (age > HOUR) context.waitUntil(pull(context.env).catch(() => {}));
  return age < 24 * HOUR ? c.eur : 0;
}

// Те саме середнє рахує T.fuel() в assets/app.js.
async function petrol(env) {
  const v = JSON.parse(await env.FUEL_KV.get('fuel-prices')).networks.map(n => n.a95).filter(x => x > 0);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
}

export async function onRequestGet(context) {
  // Без умовних заголовків: інакше статика відповість 304 і браузер покаже вчорашні цифри.
  const headers = new Headers(context.request.headers);
  headers.delete('If-None-Match');
  headers.delete('If-Modified-Since');
  const [page, eur, a95] = await Promise.all([
    context.next(new Request(context.request, { headers })),
    euro(context).catch(() => 0),
    petrol(context.env).catch(() => 0)
  ]);
  if (page.status !== 200 || !(eur || a95)) return page;
  const live = {};
  if (eur) live.eur = fmt(eur, 2) + ' грн';
  if (a95) { live.a95 = fmt(a95, 2) + ' грн'; live.km100 = fmt(a95 * 8, 0) + '\u00a0грн'; }
  const rw = new HTMLRewriter();
  for (const k in live) rw.on(`[data-live="${k}"]`, { element(el) { el.setInnerContent(live[k]); } });
  const res = rw.transform(page);
  const fresh = new Response(res.body, res);
  fresh.headers.delete('ETag');
  fresh.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  return fresh;
}
