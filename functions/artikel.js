import { listArticles } from './_lib/articles.js';
import { renderArticlesListPage } from './_lib/layout.js';

export async function onRequestGet({ request, env }) {
  const origin = new URL(request.url).origin;
  const articles = await listArticles(env, { includeDrafts: false });
  return new Response(renderArticlesListPage(articles, origin), {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=120, s-maxage=300',
    },
  });
}
