import { estimateReadMinutes } from './articles.js';

export function escHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

export function safeUrl(url, fallback = '/img/jack-hammer.webp') {
  const u = String(url || '').trim();
  if (u.startsWith('/') && !u.startsWith('//')) return u;
  if (/^https?:\/\//i.test(u)) return u;
  return fallback;
}

export function formatDateId(iso) {
  if (!iso) return '';
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Makassar',
  });
}

const SHARED_STYLES = `
<style>
  .post-hero {
    background: #fff;
    border-bottom: 1px solid var(--line);
    padding: 28px 0 36px;
  }
  .crumb {
    display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
    font-size: .84rem; font-weight: 600; color: var(--muted); margin-bottom: 16px;
  }
  .crumb a { text-decoration: none; }
  .crumb a:hover { color: var(--yellow-d); }
  .post-cat {
    display: inline-flex; align-items: center; gap: 8px;
    background: #fff8e1; border: 1px solid #f2d572; color: #7a5700;
    padding: 5px 12px; border-radius: 999px;
    font-size: .76rem; font-weight: 800; letter-spacing: .04em; text-transform: uppercase;
    margin-bottom: 14px;
  }
  .post-hero h1 {
    font-size: clamp(1.65rem, 4.2vw, 2.55rem);
    font-weight: 800; line-height: 1.2; color: var(--dark);
    max-width: 860px; margin-bottom: 14px;
  }
  .post-excerpt {
    font-size: 1.05rem; color: var(--muted); max-width: 780px; margin-bottom: 20px;
  }
  .post-meta {
    display: flex; flex-wrap: wrap; align-items: center; gap: 14px 22px;
    padding-top: 16px; border-top: 1px solid var(--line);
    font-size: .88rem; color: var(--muted); font-weight: 600;
  }
  .author-inline { display: inline-flex; align-items: center; gap: 10px; color: var(--dark); text-decoration: none; }
  .author-badge {
    width: 38px; height: 38px; border-radius: 10px;
    background: var(--dark); color: var(--yellow);
    display: grid; place-items: center; font-weight: 800; font-size: .88rem; flex-shrink: 0;
  }
  .author-inline small { display: block; font-size: .76rem; color: var(--muted); font-weight: 600; }

  .post-section { padding: 36px 0 64px; }
  .post-layout { display: grid; gap: 32px; align-items: start; }
  .post-cover {
    border-radius: var(--radius); overflow: hidden; border: 1px solid var(--line);
    background: #eee; margin-bottom: 26px; aspect-ratio: 16 / 9;
  }
  .post-cover img { width: 100%; height: 100%; object-fit: cover; }

  .post-body {
    background: #fff; border: 1px solid var(--line); border-radius: 18px;
    padding: 24px 20px; box-shadow: 0 2px 10px rgba(20,20,20,.03);
  }
  .post-body p { margin-bottom: 1.15em; color: var(--text); font-size: 1.02rem; line-height: 1.78; }
  .post-body h2 {
    font-size: clamp(1.25rem, 2.8vw, 1.55rem); font-weight: 800; color: var(--dark);
    margin: 1.65em 0 .6em; padding-left: 14px; border-left: 4px solid var(--yellow);
  }
  .post-body h3 { font-size: 1.1rem; font-weight: 700; margin: 1.25em 0 .45em; }
  .post-body ul, .post-body ol { margin: 0 0 1.25em; padding-left: 1.35em; display: grid; gap: 8px; }
  .post-body li { line-height: 1.68; }
  .post-figure {
    margin: 22px 0; background: var(--bg); border: 1px solid var(--line);
    border-radius: var(--radius); overflow: hidden;
  }
  .post-figure img { width: 100%; max-height: 420px; object-fit: cover; }
  .post-figure figcaption { padding: 10px 14px; font-size: .84rem; color: var(--muted); font-weight: 600; }

  .article-cta {
    margin: 28px 0; padding: 22px; border-radius: 16px;
    background: #fff8e1; border: 2px solid var(--yellow);
    display: grid; gap: 16px; align-items: center;
  }
  .article-cta--dark {
    background: var(--dark); border-color: var(--dark); color: #fff;
  }
  .article-cta__badge {
    display: inline-block; font-size: .72rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase;
    padding: 4px 10px; border-radius: 999px; background: var(--dark); color: var(--yellow); margin-bottom: 8px;
  }
  .article-cta--dark .article-cta__badge { background: var(--yellow); color: var(--dark); }
  .article-cta h3 { font-size: 1.12rem; margin-bottom: 6px; }
  .article-cta--dark h3 { color: #fff; }
  .article-cta p { font-size: .92rem; color: var(--muted); margin: 0 !important; line-height: 1.55 !important; }
  .article-cta--dark p { color: #d0d0d0; }
  .article-cta .btn { white-space: nowrap; justify-self: start; }

  .author-box {
    margin-top: 28px; padding: 22px; border-radius: 18px;
    background: #fff; border: 1px solid var(--line);
    display: grid; gap: 16px; align-items: start;
  }
  .author-box__avatar {
    width: 68px; height: 68px; border-radius: 16px;
    background: var(--dark); color: var(--yellow);
    display: grid; place-items: center; font-weight: 800; font-size: 1.5rem;
    border: 3px solid var(--yellow);
  }
  .author-box__eyebrow {
    font-size: .74rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase;
    color: var(--yellow-d); margin-bottom: 4px;
  }
  .author-box h3 { font-size: 1.2rem; margin-bottom: 2px; }
  .author-box__role { font-size: .9rem; font-weight: 700; color: var(--dark); margin-bottom: 10px; }
  .author-box__skills { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
  .author-box__skills span {
    font-size: .76rem; font-weight: 700; padding: 4px 10px; border-radius: 999px;
    background: var(--bg); border: 1px solid var(--line); color: var(--text);
  }
  .author-box__bio { font-size: .92rem; color: var(--muted); margin-bottom: 14px; }

  .post-sidebar { display: grid; gap: 18px; }
  .side-box {
    background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 20px;
  }
  .side-box--dark { background: var(--dark); color: #fff; border-color: var(--dark); }
  .side-box--dark h3 { color: #fff; }
  .side-box--dark p { color: #cfcfcf; font-size: .9rem; }
  .side-box h3 { font-size: 1.02rem; margin-bottom: 10px; }
  .side-list { list-style: none; padding: 0; margin: 0 0 16px; display: grid; gap: 8px; font-size: .88rem; }
  .side-list li { display: flex; gap: 8px; align-items: center; }
  .side-list .ic { color: var(--wa); }
  .related-links { list-style: none; padding: 0; margin: 0; display: grid; gap: 12px; }
  .related-links li { padding-bottom: 10px; border-bottom: 1px solid var(--line); }
  .related-links li:last-child { border-bottom: 0; padding-bottom: 0; }
  .related-links a { font-weight: 700; font-size: .92rem; text-decoration: none; display: block; }
  .related-links a:hover { color: var(--yellow-d); }
  .related-links small { font-size: .78rem; color: var(--muted); }

  .art-grid { display: grid; gap: 18px; margin-top: 24px; }
  .art-card {
    background: #fff; border: 1px solid var(--line); border-radius: 16px; overflow: hidden;
    display: flex; flex-direction: column; transition: transform .15s ease, box-shadow .15s ease;
  }
  .art-card:hover { transform: translateY(-2px); box-shadow: var(--shadow); }
  .art-card__img { aspect-ratio: 16 / 9; background: #eee; overflow: hidden; }
  .art-card__img img { width: 100%; height: 100%; object-fit: cover; }
  .art-card__body { padding: 18px; display: flex; flex-direction: column; flex: 1; }
  .art-card__meta { font-size: .78rem; color: var(--muted); font-weight: 600; margin-bottom: 6px; }
  .art-card__body h2 { font-size: 1.12rem; margin-bottom: 8px; }
  .art-card__body p { font-size: .9rem; color: var(--muted); margin-bottom: 14px; }
  .art-card__more { margin-top: auto; font-weight: 800; font-size: .9rem; color: var(--dark); text-decoration: none; }
  .art-card__more:hover { color: var(--yellow-d); }

  @media (min-width: 680px) {
    .post-body { padding: 34px 36px; }
    .article-cta { grid-template-columns: 1fr auto; }
    .author-box { grid-template-columns: 80px 1fr; padding: 26px; }
    .author-box__avatar { width: 80px; height: 80px; font-size: 1.7rem; }
    .art-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (min-width: 960px) {
    .post-layout { grid-template-columns: minmax(0, 1fr) 330px; gap: 36px; }
    .post-sidebar { position: sticky; top: calc(var(--header-h) + 20px); }
    .art-grid { grid-template-columns: repeat(3, 1fr); }
  }
</style>`;

function renderChrome({ title, description, canonical, ogImage, ogType = 'website', extraHead = '', bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escHtml(title)}</title>
<meta name="description" content="${escHtml(description)}">
<meta name="theme-color" content="#141414">
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="canonical" href="${escHtml(canonical)}">
<meta property="og:title" content="${escHtml(title)}">
<meta property="og:description" content="${escHtml(description)}">
<meta property="og:image" content="${escHtml(ogImage)}">
<meta property="og:url" content="${escHtml(canonical)}">
<meta property="og:type" content="${escHtml(ogType)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
${SHARED_STYLES}
${extraHead}
</head>
<body>

<header class="header" id="top">
  <div class="container header__inner">
    <a href="/" class="logo" aria-label="SewaPro Bali – beranda">
      <svg viewBox="0 0 56 56" class="logo__mark" aria-hidden="true">
        <rect width="56" height="56" rx="12" fill="#FFB800"/>
        <path d="M10 38h36v5H10z" fill="#141414"/>
        <path d="M14 36a14 14 0 0 1 28 0z" fill="#141414"/>
        <path d="M26 20h4v8h-4z" fill="#FFB800"/>
        <path d="M22 36a6 6 0 0 1 12 0z" fill="#FFB800"/>
      </svg>
      <span class="logo__text"><b>Sewa<em>Pro</em></b><small>Sewa Alat Proyek</small></span>
    </a>
    <nav class="nav" aria-label="Menu utama">
      <a href="/#katalog">Katalog</a>
      <a href="/#cara-sewa">Cara Sewa</a>
      <a href="/#keunggulan">Keunggulan</a>
      <a href="/artikel" style="color:var(--yellow-d)">Artikel</a>
      <a href="/#faq">FAQ</a>
    </nav>
    <a class="btn btn--wa btn--sm" data-wa="Halo SewaPro, saya mau tanya sewa alat proyek." href="https://wa.me/628113892881" target="_blank" rel="noopener">
      <svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg><span>Chat WA</span>
    </a>
  </div>
</header>

<main>
${bodyHtml}
</main>

<footer class="footer">
  <div class="container footer__inner">
    <div>
      <a href="/" class="logo logo--light" aria-label="SewaPro Bali">
        <svg viewBox="0 0 56 56" class="logo__mark" aria-hidden="true">
          <rect width="56" height="56" rx="12" fill="#FFB800"/>
          <path d="M10 38h36v5H10z" fill="#141414"/>
          <path d="M14 36a14 14 0 0 1 28 0z" fill="#141414"/>
          <path d="M26 20h4v8h-4z" fill="#FFB800"/>
          <path d="M22 36a6 6 0 0 1 12 0z" fill="#FFB800"/>
        </svg>
        <span class="logo__text"><b>Sewa<em>Pro</em></b><small>Sewa Alat Proyek</small></span>
      </a>
      <p class="footer__desc">Persewaan alat pertukangan &amp; mesin konstruksi dengan layanan antar-jemput ke seluruh Bali.</p>
    </div>
    <div>
      <h4>Kontak &amp; Artikel</h4>
      <p><a data-wa="Halo SewaPro, saya mau tanya sewa alat proyek." href="https://wa.me/628113892881" target="_blank" rel="noopener">WhatsApp: 0811-3892-881</a></p>
      <p><a href="tel:+628113892881">Telepon: 0811-3892-881</a></p>
      <p><a href="/artikel">Panduan &amp; Artikel Proyek</a> · <a href="/admin/">Admin CMS</a></p>
      <p>Buka setiap hari, 07.00 – 21.00 WITA</p>
    </div>
  </div>
  <div class="container">
    <p class="footer__copy">© <span id="year">2026</span> SewaPro Bali. Semua hak dilindungi.</p>
  </div>
</footer>

<div class="sticky-cta is-visible">
  <a class="btn btn--wa btn--block" data-wa="Halo SewaPro, saya mau tanya sewa alat proyek." href="https://wa.me/628113892881" target="_blank" rel="noopener"><svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg> Chat WhatsApp – Cek Stok Gratis</a>
</div>

<a class="fab" data-wa="Halo SewaPro, saya mau tanya sewa alat proyek." href="https://wa.me/628113892881" target="_blank" rel="noopener" aria-label="Chat WhatsApp">
  <svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg>
</a>

<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-wa" viewBox="0 0 24 24"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.66-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.5h-.01a9.5 9.5 0 0 1-4.84-1.33l-.35-.2-3.6.94.96-3.5-.23-.36A9.47 9.47 0 0 1 2.53 12c0-5.24 4.27-9.5 9.52-9.5 2.54 0 4.93.99 6.72 2.79a9.43 9.43 0 0 1 2.78 6.72c0 5.24-4.27 9.5-9.5 9.5zm8.08-17.58A11.35 11.35 0 0 0 12.05.5C5.76.5.64 5.62.64 11.9c0 2.01.52 3.97 1.52 5.7L.54 23.5l6.04-1.58a11.4 11.4 0 0 0 5.46 1.39h.01c6.29 0 11.41-5.12 11.41-11.4 0-3.05-1.19-5.91-3.34-8.07z"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
</svg>
<script src="/main.js" defer></script>
</body>
</html>`;
}

export function renderSinglePostPage(article, related = [], origin = 'https://persewaanalatproyek.com') {
  const canonical = `${origin}/${encodeURIComponent(article.slug)}`;
  const cover = safeUrl(article.cover_url, '/img/jack-hammer.webp');
  const ogImg = cover.startsWith('http') ? cover : `${origin}${cover}`;
  const mins = estimateReadMinutes(article.content_html);
  const authorName = article.author_name || 'Pak Edi';
  const authorRole = article.author_role || 'Founder SewaPro Bali';
  const initials = authorName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'PE';

  const schemaJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.meta_description || article.excerpt,
    image: ogImg,
    datePublished: article.published_at,
    dateModified: article.updated_at || article.published_at,
    author: { '@type': 'Person', name: `${authorName} (${authorRole})` },
    publisher: { '@type': 'Organization', name: 'SewaPro Bali', url: origin },
    mainEntityOfPage: canonical,
  });

  const relatedHtml = related.length
    ? `<div class="side-box">
        <h3>Artikel Lainnya</h3>
        <ul class="related-links">
          ${related
            .map(
              (r) =>
                `<li><a href="/${encodeURIComponent(r.slug)}">${escHtml(r.title)}</a><small>${escHtml(formatDateId(r.published_at))}</small></li>`
            )
            .join('')}
        </ul>
      </div>`
    : `<div class="side-box">
        <h3>Alat Populer Disewa</h3>
        <ul class="related-links">
          <li><a href="/#katalog">Jack Hammer (Mesin Bobok Beton)</a><small>Bobok cor, dak &amp; jalan</small></li>
          <li><a href="/#katalog">Stamper Kodok &amp; Stamper Kuda</a><small>Pemadatan tanah &amp; paving</small></li>
          <li><a href="/#katalog">Molen Beton, Trowel &amp; Vibrator</a><small>Paket pengecoran proyek</small></li>
        </ul>
      </div>`;

  const bodyHtml = `
  <section class="post-hero">
    <div class="container">
      <nav class="crumb" aria-label="Breadcrumb">
        <a href="/">Beranda</a><span aria-hidden="true">/</span>
        <a href="/artikel">Artikel</a><span aria-hidden="true">/</span>
        <span>${escHtml(article.category || 'Panduan')}</span>
      </nav>
      <span class="post-cat">${escHtml(article.category || 'Panduan Alat Proyek')}</span>
      <h1>${escHtml(article.title)}</h1>
      ${article.excerpt ? `<p class="post-excerpt">${escHtml(article.excerpt)}</p>` : ''}
      <div class="post-meta">
        <a href="#penulis" class="author-inline">
          <span class="author-badge">${escHtml(initials)}</span>
          <span><b>${escHtml(authorName)}</b><small>${escHtml(authorRole)}</small></span>
        </a>
        <span>📅 <time datetime="${escHtml(article.published_at)}">${escHtml(formatDateId(article.published_at))}</time></span>
        <span>⏱️ ${mins} menit baca</span>
      </div>
    </div>
  </section>

  <section class="post-section">
    <div class="container">
      <div class="post-layout">
        <div>
          <figure class="post-cover">
            <img src="${escHtml(cover)}" alt="${escHtml(article.cover_alt || article.title)}" width="1200" height="675" fetchpriority="high" />
          </figure>

          <article class="post-body">
            ${article.content_html}
          </article>

          <section class="author-box" id="penulis" aria-labelledby="authorTitle">
            <div class="author-box__avatar" aria-hidden="true">${escHtml(initials)}</div>
            <div>
              <div class="author-box__eyebrow">Tentang Penulis</div>
              <h3 id="authorTitle">${escHtml(authorName)}</h3>
              <div class="author-box__role">${escHtml(authorRole)}</div>
              <div class="author-box__skills">
                <span>Pengadaan Alat Proyek</span>
                <span>Cek &amp; Perawatan Mesin</span>
                <span>Konsultasi Lapangan Bali</span>
                <span>Antar-Jemput Lokasi</span>
              </div>
              <p class="author-box__bio">Pendiri <strong>SewaPro Bali</strong> yang berfokus memastikan setiap unit alat pertukangan dan mesin konstruksi (mulai dari jack hammer, stamper, molen, trowel, hingga cutter beton) siap kerja sebelum dikirim ke proyek di seluruh Bali.</p>
              <a class="btn btn--wa btn--sm" data-wa="Halo Pak Edi / Tim SewaPro Bali, saya membaca artikel '${escHtml(article.title)}' dan ingin konsultasi alat proyek." href="https://wa.me/628113892881" target="_blank" rel="noopener">
                <svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg> Konsultasi dengan Tim Pak Edi
              </a>
            </div>
          </section>
        </div>

        <aside class="post-sidebar">
          <div class="side-box side-box--dark">
            <h3>Butuh Alat Proyek Cepat di Bali?</h3>
            <p>Sebutkan jenis alat &amp; lokasi proyek. Unit dicek sebelum berangkat dan langsung diantar ke lokasi.</p>
            <ul class="side-list">
              <li><svg class="ic" aria-hidden="true"><use href="#i-check"/></svg> Unit terawat &amp; siap pakai</li>
              <li><svg class="ic" aria-hidden="true"><use href="#i-check"/></svg> Antar-jemput seluruh Bali</li>
              <li><svg class="ic" aria-hidden="true"><use href="#i-check"/></svg> Garansi tukar unit jika kendala</li>
              <li><svg class="ic" aria-hidden="true"><use href="#i-check"/></svg> Buka tiap hari 07.00–21.00 WITA</li>
            </ul>
            <a class="btn btn--wa btn--block" data-wa="Halo SewaPro Bali, saya membaca artikel '${escHtml(article.title)}' dan ingin cek stok alat proyek." href="https://wa.me/628113892881" target="_blank" rel="noopener">
              <svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg> Chat WA 0811-3892-881
            </a>
          </div>

          ${relatedHtml}
        </aside>
      </div>
    </div>
  </section>

  <section class="final">
    <div class="container final__inner">
      <h2>Siap Eksekusi Proyek Hari Ini Tanpa Tunggu Lama?</h2>
      <p>Konsultasikan kebutuhan alat konstruksi Anda gratis via WhatsApp bersama tim Pak Edi di SewaPro Bali.</p>
      <a class="btn btn--wa btn--lg" data-wa="Halo SewaPro Bali, saya mau konsultasi dan cek stok alat proyek." href="https://wa.me/628113892881" target="_blank" rel="noopener"><svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg> Chat WhatsApp 0811-3892-881</a>
      <p class="final__hours">Buka setiap hari · 07.00 – 21.00 WITA</p>
    </div>
  </section>`;

  return renderChrome({
    title: `${article.title} | SewaPro Bali`,
    description: article.meta_description || article.excerpt || article.title,
    canonical,
    ogImage: ogImg,
    ogType: 'article',
    extraHead: `<script type="application/ld+json">${schemaJson}</script>`,
    bodyHtml,
  });
}

export function renderArticlesListPage(articles, origin = 'https://persewaanalatproyek.com') {
  const cards = articles.length
    ? articles
        .map((a) => {
          const cover = safeUrl(a.cover_url, '/img/jack-hammer.webp');
          return `
          <article class="art-card">
            <a href="/${encodeURIComponent(a.slug)}" class="art-card__img">
              <img src="${escHtml(cover)}" alt="${escHtml(a.cover_alt || a.title)}" loading="lazy" />
            </a>
            <div class="art-card__body">
              <div class="art-card__meta">${escHtml(a.category || 'Panduan')} · ${escHtml(formatDateId(a.published_at))} · ${escHtml(a.author_name || 'Pak Edi')}</div>
              <h2><a href="/${encodeURIComponent(a.slug)}">${escHtml(a.title)}</a></h2>
              <p>${escHtml(a.excerpt || a.meta_description || '')}</p>
              <a class="art-card__more" href="/${encodeURIComponent(a.slug)}">Baca Panduan →</a>
            </div>
          </article>`;
        })
        .join('')
    : '<p>Belum ada artikel yang diterbitkan.</p>';

  const bodyHtml = `
  <section class="post-hero">
    <div class="container">
      <nav class="crumb" aria-label="Breadcrumb"><a href="/">Beranda</a><span aria-hidden="true">/</span><span>Artikel</span></nav>
      <span class="post-cat">Edukasi Lapangan · SewaPro Bali</span>
      <h1>Panduan &amp; Tips Alat Proyek Konstruksi di Bali</h1>
      <p class="post-excerpt">Artikel praktis dari Pak Edi (Founder SewaPro Bali) tentang cara memilih mesin proyek yang tepat, hitung efisiensi sewa vs beli, dan perawatan di lapangan.</p>
    </div>
  </section>
  <section class="post-section">
    <div class="container">
      <div class="art-grid">${cards}</div>
    </div>
  </section>`;

  return renderChrome({
    title: 'Panduan & Artikel Alat Proyek Bali | SewaPro Bali',
    description: 'Kumpulan panduan memilih jack hammer, stamper, molen, trowel, dan efisiensi sewa alat proyek di Bali dari Pak Edi (Founder SewaPro Bali).',
    canonical: `${origin}/artikel`,
    ogImage: `${origin}/img/og-image.jpg`,
    bodyHtml,
  });
}

export function renderNotFoundPage(origin = 'https://persewaanalatproyek.com') {
  const bodyHtml = `
  <section class="post-hero" style="text-align:center; padding: 72px 0;">
    <div class="container container--narrow">
      <span class="post-cat">404 · Halaman Tidak Ditemukan</span>
      <h1>Artikel atau Halaman Tidak Ditemukan</h1>
      <p class="post-excerpt" style="margin-inline:auto;">Halaman yang Anda buka belum tersedia atau sudah dipindahkan. Silakan lihat katalog alat proyek atau baca panduan terbaru kami.</p>
      <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
        <a class="btn btn--dark" href="/">Kembali ke Beranda</a>
        <a class="btn btn--wa" href="/artikel">Lihat Semua Artikel</a>
      </div>
    </div>
  </section>`;
  return renderChrome({
    title: 'Halaman Tidak Ditemukan | SewaPro Bali',
    description: 'Sewa alat proyek di Bali siap antar ke lokasi.',
    canonical: origin,
    ogImage: `${origin}/img/og-image.jpg`,
    bodyHtml,
  });
}
