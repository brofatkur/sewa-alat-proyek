export async function onRequestGet({ params, env }) {
  const parts = Array.isArray(params.path) ? params.path : [params.path];
  const key = parts.filter(Boolean).join('/');
  if (!key || key.includes('..')) {
    return new Response('Not found', { status: 404 });
  }

  if (env?.MEDIA) {
    const obj = await env.MEDIA.get(key);
    if (obj) {
      const headers = new Headers();
      obj.writeHttpMetadata(headers);
      if (!headers.get('Content-Type')) headers.set('Content-Type', 'application/octet-stream');
      headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      return new Response(obj.body, { headers });
    }
  }

  if (env?.DB) {
    try {
      const row = await env.DB.prepare('SELECT content_type, data_b64 FROM media_assets WHERE key = ? LIMIT 1')
        .bind(key)
        .first();
      if (row) {
        const bin = atob(row.data_b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new Response(bytes, {
          headers: {
            'Content-Type': row.content_type || 'application/octet-stream',
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        });
      }
    } catch {}
  }

  return new Response('Gambar tidak ditemukan', { status: 404 });
}
