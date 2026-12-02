import { ensureSchema, listArticles, normalizeSlug } from '../../_lib/articles.js';
import { jsonResponse, verifySession } from '../../_lib/auth.js';

function cleanHtml(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
}

export async function onRequestGet({ request, env }) {
  const auth = await verifySession(request, env);
  if (!auth.ok) return jsonResponse({ error: auth.error }, auth.status);

  const articles = await listArticles(env, { includeDrafts: true });
  return jsonResponse({ articles, d1Connected: Boolean(env.DB) });
}

export async function onRequestPost({ request, env }) {
  const auth = await verifySession(request, env);
  if (!auth.ok) return jsonResponse({ error: auth.error }, auth.status);
  if (!env.DB) {
    return jsonResponse(
      { error: 'Database Cloudflare D1 (binding DB) belum terhubung. Hubungkan D1 dulu untuk menyimpan artikel baru.' },
      503
    );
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
    const res = await env.DB.prepare(
      `INSERT INTO articles
      (slug, title, category, excerpt, content_html, cover_url, cover_alt, meta_description, author_name, author_role, status, published_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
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
        publishedAt
      )
      .run();

    return jsonResponse({ ok: true, id: res.meta?.last_row_id, slug }, 201);
  } catch (err) {
    const msg = String(err?.message || err);
    if (/UNIQUE/i.test(msg)) {
      return jsonResponse({ error: `Slug "/${slug}" sudah dipakai artikel lain.` }, 409);
    }
    return jsonResponse({ error: `Gagal menyimpan artikel: ${msg}` }, 500);
  }
}
