CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Panduan Alat Proyek',
  excerpt TEXT NOT NULL DEFAULT '',
  content_html TEXT NOT NULL,
  cover_url TEXT NOT NULL DEFAULT '/img/jack-hammer.webp',
  cover_alt TEXT NOT NULL DEFAULT '',
  meta_description TEXT NOT NULL DEFAULT '',
  author_name TEXT NOT NULL DEFAULT 'Pak Edi',
  author_role TEXT NOT NULL DEFAULT 'Founder SewaPro Bali',
  status TEXT NOT NULL DEFAULT 'published',
  published_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_articles_status_date ON articles(status, published_at DESC);
