import { listArticles } from '../_lib/articles.js';
import { jsonResponse } from '../_lib/auth.js';

export async function onRequestGet({ env }) {
  const articles = await listArticles(env, { includeDrafts: false });
  return jsonResponse({
    articles: articles.map((a) => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      category: a.category,
      excerpt: a.excerpt,
      cover_url: a.cover_url,
      cover_alt: a.cover_alt,
      author_name: a.author_name,
      author_role: a.author_role,
      published_at: a.published_at,
    })),
  });
}
