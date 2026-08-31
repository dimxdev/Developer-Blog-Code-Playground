import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { eq, count, desc, sql } from "drizzle-orm";
import { rateLimiter } from "hono-rate-limiter";
import { db } from "../db";
import { articles, likes, comments } from "../db/schema";
import { ensureArticle } from "../db/queries";

const app = new Hono();

const likeLimiter = rateLimiter({
  windowMs: 60_000,
  limit: 10,
  keyGenerator: (c) => c.req.header("x-forwarded-for") ?? "anonymous",
});

const commentLimiter = rateLimiter({
  windowMs: 60_000,
  limit: 5,
  keyGenerator: (c) => c.req.header("x-forwarded-for") ?? "anonymous",
});

const viewLimiter = rateLimiter({
  windowMs: 60_000,
  limit: 30,
  keyGenerator: (c) => c.req.header("x-forwarded-for") ?? "anonymous",
});

app.get("/:slug/likes", async (c) => {
  const slug = c.req.param("slug");
  const article = await db.query.articles.findFirst({
    where: eq(articles.slug, slug),
  });
  return c.json({ slug, count: article?.likeCount ?? 0 });
});

app.post(
  "/:slug/like",
  likeLimiter,
  zValidator("json", z.object({ fingerprint: z.string().min(1).max(255) })),
  async (c) => {
    const slug = c.req.param("slug");
    const { fingerprint } = c.req.valid("json");

    await ensureArticle(slug);

    const [inserted] = await db
      .insert(likes)
      .values({ articleSlug: slug, fingerprint })
      .onConflictDoNothing()
      .returning();

    if (inserted) {
      await db
        .update(articles)
        .set({ likeCount: (await countLikes(slug)) })
        .where(eq(articles.slug, slug));
    }

    const article = await db.query.articles.findFirst({
      where: eq(articles.slug, slug),
    });

    return c.json({ slug, count: article?.likeCount ?? 0, liked: true }, inserted ? 201 : 200);
  }
);

async function countLikes(slug: string) {
  const [row] = await db
    .select({ value: count() })
    .from(likes)
    .where(eq(likes.articleSlug, slug));
  return row?.value ?? 0;
}

app.get("/:slug/views", async (c) => {
  const slug = c.req.param("slug");
  const article = await db.query.articles.findFirst({
    where: eq(articles.slug, slug),
  });
  return c.json({ slug, views: article?.viewCount ?? 0 });
});

app.post("/:slug/view", viewLimiter, async (c) => {
  const slug = c.req.param("slug");

  await ensureArticle(slug);

  const [article] = await db
    .update(articles)
    .set({ viewCount: sql`${articles.viewCount} + 1` })
    .where(eq(articles.slug, slug))
    .returning();

  return c.json({ slug, views: article?.viewCount ?? 0 });
});

app.get(
  "/:slug/comments",
  zValidator(
    "query",
    z.object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(50).default(10),
    })
  ),
  async (c) => {
    const slug = c.req.param("slug");
    const { page, limit } = c.req.valid("query");

    const [items, [total]] = await Promise.all([
      db
        .select()
        .from(comments)
        .where(eq(comments.articleSlug, slug))
        .orderBy(desc(comments.createdAt))
        .limit(limit)
        .offset((page - 1) * limit),
      db.select({ value: count() }).from(comments).where(eq(comments.articleSlug, slug)),
    ]);

    return c.json({
      slug,
      page,
      limit,
      total: total?.value ?? 0,
      items,
    });
  }
);

app.post(
  "/:slug/comments",
  commentLimiter,
  zValidator(
    "json",
    z.object({
      name: z.string().min(1).max(100),
      email: z.string().email().optional(),
      content: z.string().min(1).max(2000),
    })
  ),
  async (c) => {
    const slug = c.req.param("slug");
    const body = c.req.valid("json");

    await ensureArticle(slug);

    const [comment] = await db
      .insert(comments)
      .values({ articleSlug: slug, ...body })
      .returning();

    return c.json(comment, 201);
  }
);

export default app;
