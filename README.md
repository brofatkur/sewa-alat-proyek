# SewaPro Bali – Sewa Alat Proyek

Landing page & CMS artikel persewaan alat proyek Bali (`persewaanalatproyek.com`) dengan fokus CTA WhatsApp **0811-3892-881**.

## Struktur Cloudflare Pages + D1 + R2
- `/` → Landing page statis (`index.html`, `style.css`, `main.js`)
- `/<slug>` → Halaman *single post* artikel SEO (`functions/[slug].js`)
- `/artikel` → Daftar semua artikel (`functions/artikel.js`)
- `/sitemap.xml` → Sitemap XML otomatis (`functions/sitemap.xml.js`)
- `/admin/` → Dashboard CMS Artikel dengan login username & password (`admin/index.html`)
- `/media/*` → Penyajian gambar yang diunggah ke Cloudflare R2 (`functions/media/[[path]].js`)

## Pengaturan di Cloudflare Pages
1. Buat database D1 bernama `sewa-alat-proyek-db` lalu isi `database_id` di `wrangler.jsonc` dan ikat (*binding*) dengan nama `DB`.
2. Buat bucket R2 bernama `sewa-alat-proyek-media` dan ikat (*binding*) dengan nama `MEDIA`.
3. Di **Pages → Settings → Environment variables**, tambahkan:
   - `ADMIN_USERNAME` (contoh: `pakedi`)
   - `ADMIN_PASSWORD` (kata sandi rahasia admin)
   - `SESSION_SECRET` (string acak minimal 32 karakter)
4. (Opsional) Jalankan migrasi tabel: `npx wrangler d1 execute sewa-alat-proyek-db --remote --file=migrations/0001_init.sql` (tabel juga otomatis dibuat & diisi artikel awal saat pertama kali diakses).
