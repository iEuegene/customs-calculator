// _headers не діє на відповіді функцій, тому заголовки захисту для API ставимо тут.
export async function onRequest({ next }) {
  const r = await next(), res = new Response(r.body, r);
  res.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  return res;
}
