import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { rateLimiter } from "hono-rate-limiter";
import { db } from "../db";
import { subscribers } from "../db/schema";

const app = new Hono();

const subscribeLimiter = rateLimiter({
  windowMs: 60_000,
  limit: 5,
  keyGenerator: (c) => c.req.header("x-forwarded-for") ?? "anonymous",
});

app.post(
  "/",
  subscribeLimiter,
  zValidator("json", z.object({ email: z.string().email() })),
  async (c) => {
    const { email } = c.req.valid("json");

    const [inserted] = await db
      .insert(subscribers)
      .values({ email })
      .onConflictDoNothing()
      .returning();

    return c.json(
      { email, subscribed: true, alreadySubscribed: !inserted },
      inserted ? 201 : 200
    );
  }
);

export default app;
