**English** | [Bahasa Indonesia](README.id.md)

# Developer Blog + Code Playground

A personal technical blog for writing web development learning notes. Articles are written in Markdown or MDX and rendered statically by Astro. Interactive parts (likes, comments, search, view counter, newsletter form) are React islands that talk to a separate API built with Bun and Hono, backed by PostgreSQL.

It is a personal project. Despite the "Code Playground" in the name, the repository does not contain an in-browser code editor: what exists in the code is the blog, its API, and the interactive features listed below.

## Screenshots

<p align="center">
  <img src="docs/screenshots/developer-blog-1.webp" width="100%" alt="Developer Blog + Code Playground" />
</p>
<p align="center">
  <img src="docs/screenshots/developer-blog-2.webp" width="49%" alt="Developer Blog + Code Playground" />
  <img src="docs/screenshots/developer-blog-3.webp" width="49%" alt="Developer Blog + Code Playground" />
</p>

## Features

- Articles in Markdown/MDX through Astro Content Collections, with Zod-validated front matter.
- Syntax highlighting (Shiki, following the light/dark theme), estimated reading time, an automatic table of contents, and a reading progress bar.
- Likes with duplicate prevention per browser fingerprint.
- Paginated comments.
- Article search (PostgreSQL `ILIKE` over title, excerpt, and tags) with debounce on the frontend.
- View counter per article.
- Newsletter subscription form.
- Share buttons and an RSS feed at `/rss.xml`.
- Light/dark mode that is saved and does not flash on reload.
- Rate limiting on the like, comment, and view endpoints (per minute: 10 likes, 5 comments, 30 views).
- Pages are static by default; only the interactive components load JavaScript (islands architecture).

## Tech stack

| Part | Technology |
|---|---|
| Frontend | Astro, React 19, Tailwind CSS v4, Framer Motion, MDX, Inter and JetBrains Mono fonts |
| Backend | Bun, Hono, Zod with `@hono/zod-validator`, `hono-rate-limiter` |
| Database | PostgreSQL with Drizzle ORM and drizzle-kit |

## How it works

The blog content lives in `frontend/src/content/blog/` as Markdown files. The database does not store article bodies. It stores article metadata (slug, title, excerpt, tags) used for search, plus like and view counters, comments, and newsletter subscribers. The `seed.ts` script copies the article metadata into the `articles` table.

### API endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/articles/:slug/likes` | Like count |
| `POST` | `/api/articles/:slug/like` | Add a like (one per fingerprint) |
| `GET` | `/api/articles/:slug/views` | View count |
| `POST` | `/api/articles/:slug/view` | Add a view |
| `GET` | `/api/articles/:slug/comments` | Comments (paginated) |
| `POST` | `/api/articles/:slug/comments` | Add a comment |
| `GET` | `/api/search?q=` | Search articles |
| `POST` | `/api/newsletter` | Subscribe to the newsletter |

## Project structure

```
.
├── frontend/                # Astro + React + Tailwind
│   └── src/
│       ├── components/      # Astro components and React islands
│       ├── content/blog/    # Markdown/MDX articles
│       ├── layouts/         # BaseLayout
│       ├── lib/             # Reading time, fingerprint
│       └── pages/           # /, /blog, /blog/[slug], /about, /rss.xml
└── backend/                 # Hono + Bun API
    └── src/
        ├── db/              # Drizzle schema, client, queries, seed script
        ├── routes/          # articles, search, newsletter
        ├── index.ts         # Hono app
        └── server.ts        # Bun entry point
```

## Getting started

Prerequisites: [Bun](https://bun.sh), Node.js 22.12 or newer (required by the frontend), and a local PostgreSQL instance.

```bash
# 1. Database
createdb devblog

# 2. Backend
cd backend
bun install
cp .env.example .env      # set DATABASE_URL, FRONTEND_URL, PORT
bunx drizzle-kit push     # apply the schema
bun run src/db/seed.ts    # seed article metadata used by search
bun run dev               # http://localhost:3000

# 3. Frontend (second terminal)
cd frontend
bun install
cp .env.example .env      # set PUBLIC_API_URL
bun run dev               # http://localhost:4321
```

Environment variables: backend `DATABASE_URL`, `FRONTEND_URL`, `PORT`; frontend `PUBLIC_API_URL`.

## Context

Personal project for recording web development learning notes and practicing a split frontend/API architecture.
