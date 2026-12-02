import { ensureSchema } from '../../_lib/articles.js';
import { jsonResponse, verifySession } from '../../_lib/auth.js';

const ALLOWED_TYPES = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
]);

function toBase64(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

export async function onRequestPost({ request, env }) {
  const auth = await verifySession(request, env);
  if (!auth.ok) return jsonResponse({ error: auth.error }, auth.status);
  if (!env.MEDIA && !env.DB) {
    return jsonResponse(
      { error: 'Binding Cloudflare D1 (DB) atau R2 (MEDIA) belum terhubung.' },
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

  const maxBytes = env.MEDIA ? 5 * 1024 * 1024 : 1500 * 1024;
  if (file.size > maxBytes) {
    return jsonResponse(
      { error: env.MEDIA ? 'Ukuran gambar maksimal 5 MB.' : 'Ukuran gambar maksimal 1,5 MB (mode penyimpanan D1).' },
      400
    );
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
  const buf = await file.arrayBuffer();

  if (env.MEDIA) {
    await env.MEDIA.put(key, buf, {
      httpMetadata: { contentType: file.type },
    });
    return jsonResponse({ ok: true, storage: 'r2', key, url: `/media/${key}` }, 201);
  }

  await ensureSchema(env.DB);
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS media_assets (
      key TEXT PRIMARY KEY,
      content_type TEXT NOT NULL,
      data_b64 TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`
  ).run();
  await env.DB.prepare('INSERT OR REPLACE INTO media_assets (key, content_type, data_b64) VALUES (?, ?, ?)')
    .bind(key, file.type, toBase64(new Uint8Array(buf)))
    .run();

  return jsonResponse({ ok: true, storage: 'd1', key, url: `/media/${key}` }, 201);
}
