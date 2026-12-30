// Середня витрата людини в cookie. Ставить її сервер, бо Safari стирає створені скриптом cookie через 7 днів. У базу нічого не пишемо.
const FUELS = ['a95', 'a92', 'dt', 'lpg'];
const reply = (status, cookie) => new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...(cookie ? { 'Set-Cookie': `my_fuel=${cookie}; Path=/; Secure; SameSite=Lax` } : {}) } });

export async function onRequestPost({ request }) {
  let b;
  try { b = await request.json(); } catch (e) { return reply(400); }
  const use = b && b.use;
  if (typeof use !== 'number' || !(use >= 2 && use <= 30) || !FUELS.includes(b.fuel) || !['log', 'tank'].includes(b.src)) return reply(400);
  return reply(204, `${Math.round(use * 10) / 10}_${b.fuel}_${b.src}; Max-Age=31536000`);
}

export async function onRequestDelete() {
  return reply(204, '; Max-Age=0');
}
