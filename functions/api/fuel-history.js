// Історія середніх цін на пальне по Україні з червня 2015 року.
// Джерело: помісячні сторінки index.minfin.com.ua (Консалтингова група А-95). Зберігається в KV.
// Поточний місяць дочитуємо самі, коли дані старші за 3 години. Пропущені місяці теж, порціями.
const SRC = 'https://index.minfin.com.ua/ua/markets/fuel/';
const FIRST = [2015, 6], BATCH = 20, STALE = 3 * 36e5;
const kyiv = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Kyiv' }).format(new Date());

export function parseMonth(html, ym) {
  const a = html.indexOf('<caption'), b = html.indexOf('</table>', a);
  if (a < 0 || b < 0) return null;
  const rows = [];
  for (const tr of html.slice(a, b).split('<tr').slice(1)) {
    const c = [...tr.matchAll(/<td[^>]*>([\s\S]*?)(?=<\/td>|<td|<\/tr>|$)/g)].map(m => m[1].replace(/<[^>]*>/g, ' ').trim());
    const d = c.length === 7 && c[0].match(/(\d{2})\.(\d{2})\.(\d{4})/);
    if (!d || d[3] + '-' + d[2] !== ym) continue;
    const n = i => { const v = parseFloat(c[i].replace(',', '.')); return v > 3 && v < 1000 ? v : null; };
    // Колонки: дата, А-95+, А-95, А-92, ДП, ДП+, газ
    const r = [d[3] + '-' + d[2] + '-' + d[1], n(2), n(3), n(4), n(6)];
    if (r.slice(1).some(Boolean)) rows.push(r);
  }
  return rows;
}

export function summarize(days) {
  const last = days[days.length - 1];
  const at = n => {
    const t = new Date(Date.parse(last[0]) - n * 864e5).toISOString().slice(0, 10);
    let r = null;
    for (let i = days.length - 1; i >= 0; i--) if (days[i][0] <= t) { r = days[i]; break; }
    return r;
  };
  const y = {};
  for (const r of days) {
    const o = y[r[0].slice(0, 4)] ||= [[0, 0], [0, 0], [0, 0], [0, 0]];
    for (let i = 0; i < 4; i++) if (r[i + 1]) { o[i][0] += r[i + 1]; o[i][1]++; }
  }
  return { last, month: at(30), year: at(365), years: Object.keys(y).sort().reverse().map(k => [k, ...y[k].map(([s, n]) => n ? +(s / n).toFixed(2) : null)]) };
}

function months() {
  const [ny, nm] = kyiv().split('-').map(Number), out = [];
  for (let [y, m] = FIRST; y < ny || (y === ny && m <= nm); m === 12 ? (y++, m = 1) : m++) out.push(y + '-' + String(m).padStart(2, '0'));
  return out;
}

export async function getHistory(env) {
  const h = JSON.parse(await env.FUEL_KV.get('fuel-history') || 'null') || { m: {}, checked: 0, retry: 0 };
  const all = months(), now = Date.now(), cur = all[all.length - 1], prev = all[all.length - 2];
  const missing = all.filter(k => k !== cur && !h.m[k]);
  const want = missing.length && now > h.retry ? missing.slice(0, BATCH) : [];
  const stale = now - h.checked > STALE;
  if (stale) { want.push(cur); if (+kyiv().slice(8) <= 7 && !want.includes(prev)) want.push(prev); }
  if (want.length) {
    let bad = 0;
    const queue = want.slice();
    await Promise.all([0, 1, 2, 3].map(async () => {
      for (let ym; (ym = queue.shift());) {
        try {
          const r = await fetch(SRC + ym + '/', { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; RozmytnennyaFuelBot/1.0; +https://rozmytnennya.com.ua)' }, signal: AbortSignal.timeout(12000) });
          const rows = r.ok ? parseMonth(await r.text(), ym) : null;
          if (rows && (rows.length || !h.m[ym])) { if (rows.length || ym !== cur) h.m[ym] = rows; } else if (ym !== cur) bad++;
        } catch (e) { bad++; }
      }
    }));
    if (stale) h.checked = now;
    h.retry = bad ? now + 6e5 : 0;
    const days = flat(h);
    await env.FUEL_KV.put('fuel-history', JSON.stringify(h));
    if (days.length) await env.FUEL_KV.put('fuel-summary', JSON.stringify(summarize(days)));
  }
  return { days: flat(h), missing: all.filter(k => k !== cur && !h.m[k]).length };
}
const flat = h => Object.keys(h.m).sort().flatMap(k => h.m[k]);

export async function onRequestGet({ request, env, waitUntil }) {
  const cache = caches.default, key = new Request(new URL('/api/fuel-history', request.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  const json = (o, s, ttl) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': ttl ? 'public, max-age=' + ttl : 'no-store' } });
  try {
    const { days, missing } = await getHistory(env);
    if (!days.length) return json({ error: 'no_data' }, 503);
    const res = json({ source: SRC, fields: ['date', 'a95', 'a92', 'dt', 'lpg'], missing, days }, 200, missing ? 0 : 1800);
    if (!missing) waitUntil(cache.put(key, res.clone()));
    return res;
  } catch (e) {
    return json({ error: 'history_failed' }, 500);
  }
}
