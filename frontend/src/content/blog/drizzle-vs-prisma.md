---
title: "Drizzle vs Prisma: Kenapa Saya Pilih Drizzle"
date: 2026-02-20
tags: ["drizzle", "database", "postgresql"]
excerpt: "Perbandingan singkat dua ORM populer di ekosistem TypeScript, dan alasan Drizzle lebih cocok buat project yang minimal overhead."
---

## Query Engine vs Query Builder

Perbedaan paling mendasar: **Prisma** punya query engine terpisah (proses Rust yang jalan di belakang layar), sedangkan **Drizzle** cuma query builder tipis di atas driver database langsung.

Ini artinya:

- Prisma butuh proses tambahan → startup lebih berat, cold start lebih lambat
- Drizzle langsung translate ke SQL, tanpa layer tambahan

## Contoh Schema

```ts
import { pgTable, serial, varchar, integer } from "drizzle-orm/pg-core";

export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  likeCount: integer("like_count").notNull().default(0),
});
```

Sintaksnya deket banget sama SQL asli, jadi query yang dihasilkan predictable — nggak ada "magic" di belakang layar.

## Kapan Pakai Prisma?

Prisma tetap punya kelebihan: Prisma Studio buat visual database browsing, dan DX yang lebih matang buat tim besar. Tapi buat project kecil-menengah yang mengutamakan performa dan minimal overhead — apalagi kalau udah pakai Bun + Hono yang sama-sama minimalis — Drizzle terasa lebih pas filosofinya.

## Kesimpulan

Nggak ada yang "lebih baik" secara mutlak — tergantung kebutuhan. Buat blog ini, Drizzle menang karena satu alasan sederhana: nggak ada proses tambahan yang perlu di-manage.
