export async function onRequestGet({ params, env }) {
  if (!env?.MEDIA) {
    return new Response('R2 storage belum terhubung.', { status: 404 });
  }
  const parts = Array.isArray(params.path) ? params.path : [params.path];
  const key = parts.filter(Boolean).join('/');
  if (!key || key.includes('..')) {
    return new Response('Not found', { status: 404 });
  }
  const obj = await env.MEDIA.get(key);
  if (!obj) {
    return new Response('Gambar tidak ditemukan', { status: 404 });
  }
  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  if (!headers.get('Content-Type')) headers.set('Content-Type', 'application/octet-stream');
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  return new Response(obj.body, { headers });
}
