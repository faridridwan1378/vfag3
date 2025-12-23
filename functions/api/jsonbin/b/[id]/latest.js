// Cloudflare Pages Function: Proxy JSONBin
// Route: /api/jsonbin/b/:id/latest

const JSONBIN_BASE = 'https://api.jsonbin.io/v3';

export async function onRequest({ request, env, params }) {
  const key = env.JSONBIN_MASTER_KEY;
  if (!key) return new Response('Missing JSONBIN_MASTER_KEY', { status: 500 });

  const id = params?.id;
  if (!id) return new Response('Missing bin id', { status: 400 });

  const url = new URL(request.url);
  const upstreamUrl = `${JSONBIN_BASE}/b/${encodeURIComponent(id)}/latest${url.search || ''}`;

  const method = request.method.toUpperCase();
  const headers = {
    'Content-Type': 'application/json',
    'X-Master-Key': key
  };

  const init = { method, headers };
  // latest biasanya GET; tapi kita forward juga jika ada method lain
  if (!['GET', 'HEAD'].includes(method)) {
    const body = await request.text();
    init.body = body && body.trim().length ? body : '{}';
  }

  const r = await fetch(upstreamUrl, init);
  const text = await r.text();
  return new Response(text, {
    status: r.status,
    headers: { 'Content-Type': r.headers.get('content-type') || 'application/json' }
  });
}
