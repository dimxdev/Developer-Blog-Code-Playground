import { db } from "./index";
import { articles } from "./schema";

const seedArticles = [
  {
    slug: "kenalan-dengan-hono",
    title: "Kenalan dengan Hono: Framework API yang Ultra-Ringan",
    excerpt:
      "Kenapa saya pindah dari Express ke Hono buat bikin API, dan apa bedanya secara performa dan developer experience.",
    tags: ["hono", "backend", "bun"],
  },
  {
    slug: "islands-architecture-astro",
    title: "Islands Architecture di Astro: Kirim JS Cuma Kalau Perlu",
    excerpt:
      "Konsep islands architecture bikin halaman default-nya statis, dan cuma komponen interaktif yang di-hydrate. Ini catatan belajar saya.",
    tags: ["astro", "frontend", "performance"],
  },
  {
    slug: "drizzle-vs-prisma",
    title: "Drizzle vs Prisma: Kenapa Saya Pilih Drizzle",
    excerpt:
      "Perbandingan singkat dua ORM populer di ekosistem TypeScript, dan alasan Drizzle lebih cocok buat project yang minimal overhead.",
    tags: ["drizzle", "database", "postgresql"],
  },
];

for (const article of seedArticles) {
  await db
    .insert(articles)
    .values(article)
    .onConflictDoUpdate({
      target: articles.slug,
      set: {
        title: article.title,
        excerpt: article.excerpt,
        tags: article.tags,
      },
    });
}

console.log(`Seeded ${seedArticles.length} articles.`);
process.exit(0);
