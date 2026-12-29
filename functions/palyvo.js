// Вписує таблицю цін у HTML на сервері, щоб її бачили пошуковики й читачі без JS.
// Якщо в KV порожньо або щось зламалось, віддаємо статичну сторінку: її заповнить assets/js/prices.js.
const KEYS = ['a96', 'a95', 'a92', 'dt', 'lpg'];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cell = x => `<td class="n">${x > 0 ? x.toFixed(2).replace('.', ',') : '–'}</td>`;

export function render(data) {
  const nets = data.networks.slice().sort((a, b) => (a.a95 || 999) - (b.a95 || 999));
  const avg = k => {
    const v = nets.map(n => n[k]).filter(x => x > 0);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
  };
  return {
    updated: `Оновлено ${data.updated}. Мереж у таблиці: ${nets.length}.`,
    rows: `<tr class="hit"><td>Середня по мережах</td>${KEYS.map(k => cell(avg(k))).join('')}</tr>` +
      nets.map(n => `<tr><td>${esc(n.name)}</td>${KEYS.map(k => cell(n[k])).join('')}</tr>`).join('')
  };
}

export async function onRequestGet(context) {
  // Без умовних заголовків: інакше статика відповість 304 і браузер покаже вчорашні ціни.
  const headers = new Headers(context.request.headers);
  headers.delete('If-None-Match');
  headers.delete('If-Modified-Since');
  const page = await context.next(new Request(context.request, { headers }));
  if (page.status !== 200) return page;
  let out;
  try {
    const data = JSON.parse(await context.env.FUEL_KV.get('fuel-prices'));
    if (!data || !data.updated || !data.networks.length) return page;
    out = render(data);
  } catch (e) {
    return page;
  }
  const res = new HTMLRewriter()
    .on('#updated', { element(el) { el.setInnerContent(out.updated); } })
    .on('#rows', { element(el) { el.setInnerContent(out.rows, { html: true }); } })
    .transform(page);
  const fresh = new Response(res.body, res);
  fresh.headers.delete('ETag');
  fresh.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  return fresh;
}
