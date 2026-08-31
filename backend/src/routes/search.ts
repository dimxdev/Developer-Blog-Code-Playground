import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { or, ilike, sql } from "drizzle-orm";
import { db } from "../db";
import { articles } from "../db/schema";

const app = new Hono();

app.get(
  "/",
  zValidator("query", z.object({ q: z.string().min(1).max(100) })),
  async (c) => {
    const { q } = c.req.valid("query");
    const pattern = `%${q}%`;

    const results = await db
      .select({
        slug: articles.slug,
        title: articles.title,
        excerpt: articles.excerpt,
        tags: articles.tags,
      })
      .from(articles)
      .where(
        or(
          ilike(articles.title, pattern),
          ilike(articles.excerpt, pattern),
          sql`${articles.tags}::text ilike ${pattern}`
        )
      )
      .limit(20);

    return c.json({ q, results });
  }
);

export default app;
