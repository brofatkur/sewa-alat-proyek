import { listArticles } from './_lib/articles.js';

export async function onRequestGet({ request, env }) {
  const origin = new URL(request.url).origin;
  const articles = await listArticles(env, { includeDrafts: false });
  const urls = [
    `<url><loc>${origin}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
    `<url><loc>${origin}/artikel</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>`,
    ...articles.map(
      (a) =>
        `<url><loc>${origin}/${encodeURIComponent(a.slug)}</loc><lastmod>${(a.updated_at || a.published_at || '2026-12-02').slice(0, 10)}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
