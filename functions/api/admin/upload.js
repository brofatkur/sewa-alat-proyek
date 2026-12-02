import { jsonResponse, verifySession } from '../../_lib/auth.js';

const ALLOWED_TYPES = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
]);

export async function onRequestPost({ request, env }) {
  const auth = await verifySession(request, env);
  if (!auth.ok) return jsonResponse({ error: auth.error }, auth.status);
  if (!env.MEDIA) {
    return jsonResponse(
      { error: 'Storage Cloudflare R2 (binding MEDIA) belum terhubung. Anda tetap bisa memakai gambar dari daftar aset /img/.' },
      503
    );
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return jsonResponse({ error: 'Permintaan upload harus berupa form-data.' }, 400);
  }

  const file = form.get('file');
  if (!file || typeof file === 'string') {
    return jsonResponse({ error: 'Pilih file gambar terlebih dahulu.' }, 400);
  }
  const ext = ALLOWED_TYPES.get(file.type);
  if (!ext) {
    return jsonResponse({ error: 'Format file harus JPG, PNG, WebP, atau GIF.' }, 400);
  }
  if (file.size > 5 * 1024 * 1024) {
    return jsonResponse({ error: 'Ukuran gambar maksimal 5 MB.' }, 400);
  }

  const stamp = Date.now().toString(36);
  const rand = crypto.randomUUID().slice(0, 8);
  const cleanName = String(file.name || 'image')
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'artikel';
  const key = `artikel/${stamp}-${rand}-${cleanName}.${ext}`;

  await env.MEDIA.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type },
  });

  return jsonResponse({ ok: true, key, url: `/media/${key}` }, 201);
}
