[English](README.md) | **Bahasa Indonesia**

# Developer Blog + Code Playground

Blog teknis pribadi untuk menulis catatan belajar pengembangan web. Artikel ditulis dalam Markdown atau MDX dan dirender secara statis oleh Astro. Bagian interaktif (like, komentar, pencarian, penghitung tayangan, formulir newsletter) adalah island React yang berkomunikasi dengan API terpisah yang dibuat dengan Bun dan Hono, dengan PostgreSQL sebagai basis datanya.

Ini adalah proyek pribadi. Meskipun ada kata "Code Playground" pada namanya, repositori ini tidak berisi editor kode di dalam browser. Yang ada di kode adalah blog, API-nya, dan fitur interaktif yang tercantum di bawah.

## Tampilan

<p align="center">
  <img src="docs/screenshots/developer-blog-1.webp" width="100%" alt="Developer Blog + Code Playground" />
</p>
<p align="center">
  <img src="docs/screenshots/developer-blog-2.webp" width="49%" alt="Developer Blog + Code Playground" />
  <img src="docs/screenshots/developer-blog-3.webp" width="49%" alt="Developer Blog + Code Playground" />
</p>

## Fitur

- Artikel dalam Markdown/MDX melalui Astro Content Collections, dengan front matter yang divalidasi Zod.
- Penyorotan sintaks (Shiki, mengikuti tema terang/gelap), estimasi waktu baca, daftar isi otomatis, dan bilah progres membaca.
- Like dengan pencegahan duplikat berdasarkan fingerprint browser.
- Komentar dengan paginasi.
- Pencarian artikel (PostgreSQL `ILIKE` pada judul, ringkasan, dan tag) dengan debounce di frontend.
- Penghitung tayangan per artikel.
- Formulir berlangganan newsletter.
- Tombol bagikan dan feed RSS di `/rss.xml`.
- Mode terang/gelap yang tersimpan dan tidak berkedip saat halaman dimuat ulang.
- Pembatasan laju (rate limiting) pada endpoint like, komentar, dan tayangan (per menit: 10 like, 5 komentar, 30 tayangan).
- Halaman bersifat statis secara bawaan; hanya komponen interaktif yang memuat JavaScript (arsitektur islands).

## Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | Astro, React 19, Tailwind CSS v4, Framer Motion, MDX, font Inter dan JetBrains Mono |
| Backend | Bun, Hono, Zod dengan `@hono/zod-validator`, `hono-rate-limiter` |
| Basis data | PostgreSQL dengan Drizzle ORM dan drizzle-kit |

## Cara kerja

Isi blog berada di `frontend/src/content/blog/` sebagai berkas Markdown. Basis data tidak menyimpan isi artikel. Basis data menyimpan metadata artikel (slug, judul, ringkasan, tag) yang dipakai untuk pencarian, ditambah penghitung like dan tayangan, komentar, dan pelanggan newsletter. Skrip `seed.ts` menyalin metadata artikel ke tabel `articles`.

### Endpoint API

| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/api/health` | Pemeriksaan status |
| `GET` | `/api/articles/:slug/likes` | Jumlah like |
| `POST` | `/api/articles/:slug/like` | Menambah like (satu per fingerprint) |
| `GET` | `/api/articles/:slug/views` | Jumlah tayangan |
| `POST` | `/api/articles/:slug/view` | Menambah tayangan |
| `GET` | `/api/articles/:slug/comments` | Daftar komentar (berpaginasi) |
| `POST` | `/api/articles/:slug/comments` | Menambah komentar |
| `GET` | `/api/search?q=` | Mencari artikel |
| `POST` | `/api/newsletter` | Berlangganan newsletter |

## Struktur proyek

```
.
├── frontend/                # Astro + React + Tailwind
│   └── src/
│       ├── components/      # Komponen Astro dan island React
│       ├── content/blog/    # Artikel Markdown/MDX
│       ├── layouts/         # BaseLayout
│       ├── lib/             # Waktu baca, fingerprint
│       └── pages/           # /, /blog, /blog/[slug], /about, /rss.xml
└── backend/                 # API Hono + Bun
    └── src/
        ├── db/              # Skema Drizzle, klien, query, skrip seed
        ├── routes/          # articles, search, newsletter
        ├── index.ts         # Aplikasi Hono
        └── server.ts        # Titik masuk Bun
```

## Memulai

Prasyarat: [Bun](https://bun.sh), Node.js 22.12 atau lebih baru (dibutuhkan frontend), dan PostgreSQL lokal.

```bash
# 1. Basis data
createdb devblog

# 2. Backend
cd backend
bun install
cp .env.example .env      # atur DATABASE_URL, FRONTEND_URL, PORT
bunx drizzle-kit push     # terapkan skema
bun run src/db/seed.ts    # isi metadata artikel untuk pencarian
bun run dev               # http://localhost:3000

# 3. Frontend (terminal kedua)
cd frontend
bun install
cp .env.example .env      # atur PUBLIC_API_URL
bun run dev               # http://localhost:4321
```

Variabel lingkungan: backend `DATABASE_URL`, `FRONTEND_URL`, `PORT`; frontend `PUBLIC_API_URL`.

## Konteks

Proyek pribadi untuk mencatat pembelajaran pengembangan web dan berlatih arsitektur frontend dan API yang terpisah.
