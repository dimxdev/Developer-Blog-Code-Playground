---
title: "Islands Architecture di Astro: Kirim JS Cuma Kalau Perlu"
date: 2026-02-03
tags: ["astro", "frontend", "performance"]
excerpt: "Konsep islands architecture bikin halaman default-nya statis, dan cuma komponen interaktif yang di-hydrate. Ini catatan belajar saya."
---

## Masalah Klasik SPA

Framework SPA tradisional biasanya ngirim satu bundle JS gede buat seluruh halaman, walaupun 90% kontennya statis (artikel blog, misalnya). Ini yang bikin Time to Interactive jadi lambat.

## Solusi: Islands Architecture

Astro render halaman sebagai HTML statis by default — nol JavaScript. Kalau ada komponen yang butuh interaktivitas (like button, comment form), kita tandai sebagai **island**, dan cuma island itu yang dapat JS.

```astro
---
import LikeButton from "../components/LikeButton";
---

<article>
  <h1>Judul Artikel</h1>
  <p>Konten statis, nol JS...</p>

  <LikeButton client:visible slug="my-post" />
</article>
```

### Hydration Directives

- `client:load` — hydrate langsung pas halaman dibuka
- `client:idle` — hydrate pas browser idle
- `client:visible` — hydrate pas komponen masuk viewport (lazy, cocok buat komponen di bawah fold)
- Tanpa directive — statis selamanya

## Kenapa Ini Penting

Tiap island juga independen — kalau ada error di komponen comment section, nggak bakal crash seluruh halaman. Beda sama SPA yang satu error bisa bikin whole app blank.

Buat blog konten-first kayak ini, islands architecture itu ideal: mayoritas halaman statis (cepat, SEO-friendly), interaktivitas cuma di titik-titik yang benar-benar butuh.
