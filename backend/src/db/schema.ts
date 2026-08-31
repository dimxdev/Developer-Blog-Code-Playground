import { pgTable, serial, varchar, text, integer, timestamp, unique, jsonb } from "drizzle-orm/pg-core";

export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 255 }),
  excerpt: text("excerpt"),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  likeCount: integer("like_count").notNull().default(0),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const likes = pgTable(
  "likes",
  {
    id: serial("id").primaryKey(),
    articleSlug: varchar("article_slug", { length: 255 })
      .notNull()
      .references(() => articles.slug, { onDelete: "cascade" }),
    fingerprint: varchar("fingerprint", { length: 255 }).notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [unique().on(table.articleSlug, table.fingerprint)]
);

export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  articleSlug: varchar("article_slug", { length: 255 })
    .notNull()
    .references(() => articles.slug, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const subscribers = pgTable("subscribers", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
