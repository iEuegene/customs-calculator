// Вписує таблицю цін у HTML на сервері, щоб її бачили пошуковики й читачі без JS.
// Якщо в KV порожньо або щось зламалось, віддаємо статичну сторінку: її заповнить assets/js/prices.js.
import { getHistory } from './api/fuel-history.js';

const KEYS = ['a96', 'a95', 'a92', 'dt', 'lpg'];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cell = x => `<td class="n">${x > 0 ? x.toFixed(2).replace('.', ',') : '–'}</td>`;

export function render(data) {
  const nets = data.networks.slice().sort((a, b) => (a.a95 || 999) - (b.a95 || 999));
  const avg = k => {
    const v = nets.map(n => n[k]).filter(x => x > 0);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
  };
  // Той самий текст складає assets/js/prices.js, міняти треба обидва.
  const uah = k => avg(k).toFixed(2).replace('.', ',') + ' грн';
  return {
    updated: `Середня ціна А-95 на ${data.updated}: ${uah('a95')} за літр, дизеля ${uah('dt')}, газу ${uah('lpg')}. Мереж у таблиці: ${nets.length}.`,
    rows: `<tr class="hit"><td>Середня по мережах</td>${KEYS.map(k => cell(avg(k))).join('')}</tr>` +
      nets.map(n => `<tr><td>${esc(n.name)}</td>${KEYS.map(k => cell(n[k])).join('')}</tr>`).join('')
  };
}

// Середні ціни за роками для таблиці під графіком.
export const years = s => s.years.map(([y, ...v]) => `<tr><td>${esc(y)}${y === '2015' ? ', з червня' : y === s.last[0].slice(0, 4) && s.last[0].slice(5) < '12-25' ? ', досі' : ''}</td>${v.map(cell).join('')}</tr>`).join('');

export async function onRequestGet(context) {
  // Без умовних заголовків: інакше статика відповість 304 і браузер покаже вчорашні ціни.
  const headers = new Headers(context.request.headers);
  headers.delete('If-None-Match');
  headers.delete('If-Modified-Since');
  const page = await context.next(new Request(context.request, { headers }));
  if (page.status !== 200) return page;
  let out, hist = null;
  try { hist = JSON.parse(await context.env.FUEL_KV.get('fuel-summary')); } catch (e) { /* графік намалює браузер */ }
  context.waitUntil(getHistory(context.env).catch(() => {}));
  try {
    const data = JSON.parse(await context.env.FUEL_KV.get('fuel-prices'));
    if (!data || !data.updated || !data.networks.length) return page;
    out = render(data);
  } catch (e) {
    return page;
  }
  const rw = new HTMLRewriter();
  if (hist && hist.years) rw
    .on('#years', { element(el) { el.removeAttribute('hidden'); } })
    .on('#yrows', { element(el) { el.setInnerContent(years(hist), { html: true }); } });
  const res = rw
    .on('#updated', { element(el) { el.setInnerContent(out.updated); } })
    .on('#rows', { element(el) { el.setInnerContent(out.rows, { html: true }); } })
    .transform(page);
  const fresh = new Response(res.body, res);
  fresh.headers.delete('ETag');
  fresh.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  return fresh;
}
