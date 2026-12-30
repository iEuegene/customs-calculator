// Камери швидкості: свіжий перелік з n8n (патрульна поліція), кеш на добу.
// Якщо n8n недоступний, віддаємо збережений у репозиторії файл.
const ok = c => Array.isArray(c) && c.length === 7 && c.slice(0, 3).every(Number.isFinite) && c.slice(3).every(s => typeof s === 'string' && s.length < 300);

export async function onRequestGet({ request, waitUntil }) {
  const cache = caches.default;
  const key = new Request(new URL('/api/cameras', request.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  let body = null, ttl = 86400;
  try {
    const r = await fetch('https://n8n.rozmytnennya.com.ua/webhook/rc-cameras', { signal: AbortSignal.timeout(15000) });
    const j = r.ok ? await r.json() : null;
    // Чужі дані беремо лише у відомому форматі: три числа і чотири рядки.
    const items = j && Array.isArray(j.items) ? j.items.filter(ok) : [];
    if (items.length > 200 && /^\d{4}-\d\d-\d\d$/.test(j.updated)) body = JSON.stringify({ updated: j.updated, items });
  } catch (e) { /* беремо запасний файл */ }
  if (!body) {
    const f = await fetch(new URL('/assets/data/cameras.json', request.url));
    if (!f.ok) return new Response('{"error":"no_data"}', { status: 502, headers: { 'Content-Type': 'application/json' } });
    body = await f.text();
    ttl = 3600;
  }
  const res = new Response(body, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=' + ttl } });
  waitUntil(cache.put(key, res.clone()));
  return res;
}
