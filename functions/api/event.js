// Лічильник дій у журналі заправок: лише назва події і загальна кількість, без IP, cookie та ідентифікаторів.
const EVENTS = ['log_first', 'log_second', 'log_fifth', 'fuel_saved'];
// KV спільний із цінами на пальне, тому записи за добу обмежені, щоб накрутка не зупинила оновлення цін.
const DAY_LIMIT = 200;

export async function onRequestPost({ request, env }) {
  const done = status => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
  if (request.headers.get('Sec-Fetch-Site') !== 'same-origin') return done(403);
  const name = (await request.text()).slice(0, 20);
  if (!EVENTS.includes(name)) return done(400);
  try {
    const day = new Date().toISOString().slice(0, 10);
    const s = JSON.parse(await env.FUEL_KV.get('log-stats') || 'null') || { total: {} };
    if (s.day !== day) { s.day = day; s.today = 0; }
    if (s.today < DAY_LIMIT) {
      s.today++;
      s.total[name] = (s.total[name] || 0) + 1;
      await env.FUEL_KV.put('log-stats', JSON.stringify(s));
    }
  } catch (e) { /* без лічильника журнал працює далі */ }
  return done(204);
}
