import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import articles from "./routes/articles";
import search from "./routes/search";
import newsletter from "./routes/newsletter";

const app = new Hono();

app.use("*", logger());
app.use(
  "*",
  cors({
    origin: process.env.FRONTEND_URL ?? "http://localhost:4321",
  })
);

app.get("/api/health", (c) => c.json({ status: "ok" }));

app.route("/api/articles", articles);
app.route("/api/search", search);
app.route("/api/newsletter", newsletter);

export default app;
