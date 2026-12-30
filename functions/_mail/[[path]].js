// Службові файли репозиторію назовні не віддаємо.
export async function onRequest({ request, env }) {
  const page = await env.ASSETS.fetch(new URL('/404', request.url));
  return new Response(page.body, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
