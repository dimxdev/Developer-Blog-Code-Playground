---
title: "Kenalan dengan Hono: Framework API yang Ultra-Ringan"
date: 2026-01-15
tags: ["hono", "backend", "bun"]
excerpt: "Kenapa saya pindah dari Express ke Hono buat bikin API, dan apa bedanya secara performa dan developer experience."
---

## Kenapa Hono?

Selama ini saya pakai Express buat bikin REST API. Ringan, familiar, banyak tutorialnya. Tapi setelah nyoba **Hono** jalan di atas **Bun**, ada beberapa hal yang bikin saya pindah.

### 1. Web Standards API

Hono dibangun di atas Web Standards (`Request`, `Response`, `fetch`), jadi bisa jalan di mana aja — Bun, Deno, Cloudflare Workers, Node.js — tanpa perubahan kode yang signifikan.

```ts
import { Hono } from "hono";

const app = new Hono();

app.get("/api/health", (c) => c.json({ status: "ok" }));

export default app;
```

### 2. Middleware yang Composable

Middleware di Hono gampang banget di-chain, dan built-in middleware-nya (CORS, JWT, logger) udah cukup buat kebanyakan use case tanpa install library tambahan.

### 3. Performa

Kombinasi Hono + Bun terasa jauh lebih cepat startup-nya dibanding Express + Node.js, terutama pas development — hot reload jadi kerasa instan.

## Kesimpulan

Kalau kamu lagi bikin API baru dan nggak terikat legacy code, Hono + Bun layak dicoba. Overhead-nya minimal, dan filosofinya cocok banget sama Drizzle ORM yang juga ringan.
