import { getArticleBySlug, listArticles } from './_lib/articles.js';
import { renderNotFoundPage, renderSinglePostPage } from './_lib/layout.js';

const RESERVED = new Set(['admin', 'api', 'media', 'img', 'artikel', 'index', 'robots', 'sitemap']);

export async function onRequestGet(context) {
  const { params, request, env } = context;
  const rawSlug = String(params.slug || '').trim();
  if (!rawSlug || rawSlug.includes('.') || RESERVED.has(rawSlug.toLowerCase())) {
    return context.next();
  }

  const origin = new URL(request.url).origin;
  const article = await getArticleBySlug(env, rawSlug, { includeDrafts: false });
  if (!article) {
    return new Response(renderNotFoundPage(origin), {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }

  const all = await listArticles(env, { includeDrafts: false });
  const related = all.filter((a) => a.slug !== article.slug).slice(0, 4);

  return new Response(renderSinglePostPage(article, related, origin), {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=120, s-maxage=300',
    },
  });
}
