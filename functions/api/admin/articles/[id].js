import { ensureSchema, normalizeSlug } from '../../../_lib/articles.js';
import { jsonResponse, verifySession } from '../../../_lib/auth.js';

function cleanHtml(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
}

export async function onRequestPut({ params, request, env }) {
  const auth = await verifySession(request, env);
  if (!auth.ok) return jsonResponse({ error: auth.error }, auth.status);
  if (!env.DB) return jsonResponse({ error: 'Database Cloudflare D1 belum terhubung.' }, 503);

  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse({ error: 'ID artikel tidak valid.' }, 400);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Body JSON tidak valid.' }, 400);
  }

  const title = String(body?.title || '').trim();
  const slug = normalizeSlug(body?.slug || title);
  const contentHtml = cleanHtml(body?.content_html || '').trim();
  if (!title || !slug || !contentHtml) {
    return jsonResponse({ error: 'Judul, slug URL, dan isi artikel wajib diisi.' }, 400);
  }

  await ensureSchema(env.DB);
  const status = body?.status === 'draft' ? 'draft' : 'published';
  const publishedAt = String(body?.published_at || new Date().toISOString().slice(0, 10)).slice(0, 10);

  try {
    await env.DB.prepare(
      `UPDATE articles SET
        slug = ?, title = ?, category = ?, excerpt = ?, content_html = ?,
        cover_url = ?, cover_alt = ?, meta_description = ?,
        author_name = ?, author_role = ?, status = ?, published_at = ?,
        updated_at = datetime('now')
       WHERE id = ?`
    )
      .bind(
        slug,
        title,
        String(body?.category || 'Panduan Alat Proyek').trim(),
        String(body?.excerpt || '').trim(),
        contentHtml,
        String(body?.cover_url || '/img/jack-hammer.webp').trim(),
        String(body?.cover_alt || title).trim(),
        String(body?.meta_description || '').trim(),
        String(body?.author_name || 'Pak Edi').trim(),
        String(body?.author_role || 'Founder SewaPro Bali').trim(),
        status,
        publishedAt,
        id
      )
      .run();

    return jsonResponse({ ok: true, id, slug });
  } catch (err) {
    const msg = String(err?.message || err);
    if (/UNIQUE/i.test(msg)) {
      return jsonResponse({ error: `Slug "/${slug}" sudah dipakai artikel lain.` }, 409);
    }
    return jsonResponse({ error: `Gagal memperbarui artikel: ${msg}` }, 500);
  }
}

export async function onRequestDelete({ params, request, env }) {
  const auth = await verifySession(request, env);
  if (!auth.ok) return jsonResponse({ error: auth.error }, auth.status);
  if (!env.DB) return jsonResponse({ error: 'Database Cloudflare D1 belum terhubung.' }, 503);

  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse({ error: 'ID artikel tidak valid.' }, 400);
  }
  await ensureSchema(env.DB);
  await env.DB.prepare('DELETE FROM articles WHERE id = ?').bind(id).run();
  return jsonResponse({ ok: true, id });
}
