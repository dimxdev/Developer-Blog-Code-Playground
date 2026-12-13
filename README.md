# 📦 Developer Blog + Code Playground

[![Astro](https://img.shields.io/badge/Astro-FF5D01?style=for-the-badge&logo=astro&logoColor=white)](https://astro.build)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Bun](https://img.shields.io/badge/Bun-000000?style=for-the-badge&logo=bun&logoColor=FBF0DF)](https://bun.sh)
[![Hono](https://img.shields.io/badge/Hono-E36002?style=for-the-badge&logo=hono&logoColor=white)](https://hono.dev)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black)](https://orm.drizzle.team)

Blog teknis personal buat nulis catatan belajar seputar web development — dilengkapi like, comment, search, dan beberapa fitur bonus lainnya.


---

## Tampilan

<p align="center">
  <img src="docs/screenshots/developer-blog-1.webp" width="100%" alt="Developer Blog + Code Playground" />
</p>
<p align="center">
  <img src="docs/screenshots/developer-blog-2.webp" width="49%" alt="Developer Blog + Code Playground" />
  <img src="docs/screenshots/developer-blog-3.webp" width="49%" alt="Developer Blog + Code Playground" />
</p>

## ✨ Fitur

- **Blog konten-first** — artikel Markdown/MDX lewat Astro Content Collections, syntax highlighting (Shiki, dual-theme ikut dark/light), reading time, Table of Contents otomatis, reading progress bar
- **Like & Comment** — real-time, dengan dedup per fingerprint/session, rate limiting biar gak bisa spam
- **Search** — full-text-ish search (PostgreSQL `ILIKE`) dengan debounce di frontend
- **View counter** per artikel
- **Newsletter subscription** form
- **RSS feed** (`/rss.xml`)
- **Dark mode** — toggle light/dark, persisted, tanpa flash saat reload
- **Islands architecture** — Astro render statis by default, cuma komponen interaktif (like/comment/search) yang hydrate JS
- Desain **minimalist + neubrutalism** di komponen interaktif 

---

## 🛠 Tech Stack

**Frontend**
- [Astro](https://astro.build) — SSG, islands architecture
- [React](https://react.dev) — komponen interaktif (islands)
- [Tailwind CSS v4](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion/) — micro-interactions
- Content Collections (Markdown/MDX) + [Zod](https://zod.dev) schema validation

**Backend**
- [Bun](https://bun.sh) — runtime
- [Hono](https://hono.dev) — API framework, Web Standards based
- [Zod](https://zod.dev) + `@hono/zod-validator` — validasi request
- `hono-rate-limiter` — proteksi endpoint dari spam

**Database**
- PostgreSQL (local dev)
- [Drizzle ORM](https://orm.drizzle.team) — TypeScript-first query builder

---

## 📁 Struktur Project

```
.
├── frontend/          # Astro + React + Tailwind
│   └── src/
│       ├── components/    # Astro components & React islands
│       ├── content/blog/  # Artikel Markdown/MDX
│       ├── layouts/       # BaseLayout
│       ├── lib/            # Helper (reading time, fingerprint)
│       └── pages/          # Routes (/, /blog, /blog/[slug], /about, /rss.xml)
├── backend/           # Hono + Bun API
│   └── src/
│       ├── db/             # Drizzle schema, client, seed script
│       ├── routes/         # Route handlers (articles, search, newsletter)
│       ├── index.ts         # Hono app
│       └── server.ts        # Bun.serve entrypoint
```

---

## 🚀 Menjalankan Secara Lokal

### Prasyarat

- [Bun](https://bun.sh) `>= 1.4`
- PostgreSQL (local instance)

### 1. Setup Database

```bash
createdb devblog
```

### 2. Backend

```bash
cd backend
bun install
cp .env.example .env   # sesuaikan DATABASE_URL, FRONTEND_URL, PORT
bunx drizzle-kit push  # apply schema
bun run src/db/seed.ts # seed metadata artikel (title/excerpt/tags buat search)
bun run dev             # http://localhost:3000
```

### 3. Frontend

```bash
cd frontend
bun install
cp .env.example .env   # sesuaikan PUBLIC_API_URL
bun run dev             # http://localhost:4321
```

---

## 🔌 API Endpoints

| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/articles/:slug/likes` | Jumlah like |
| `POST` | `/api/articles/:slug/like` | Tambah like (dedup fingerprint) |
| `GET` | `/api/articles/:slug/views` | Jumlah view |
| `POST` | `/api/articles/:slug/view` | Tambah view |
| `GET` | `/api/articles/:slug/comments` | Daftar komentar (paginated) |
| `POST` | `/api/articles/:slug/comments` | Tambah komentar |
| `GET` | `/api/search?q=` | Cari artikel |
| `POST` | `/api/newsletter` | Subscribe newsletter |

---




