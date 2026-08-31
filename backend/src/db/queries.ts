import { db } from "./index";
import { articles } from "./schema";

export async function ensureArticle(slug: string) {
  await db.insert(articles).values({ slug, title: slug }).onConflictDoNothing({
    target: articles.slug,
  });
}
