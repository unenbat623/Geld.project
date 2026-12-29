import { Hono } from "hono";
import { createMiddleware } from "hono/factory";
import { z } from "zod";
import { assertSelf, fail, isDuplicate, readBody, requireUser, sessionUser, type App } from "./app";
import { hashPassword, hashToken, newToken, verifyPassword } from "./password";
import { publicUser, type UserRow } from "./users";

const SESSION_DAYS = 30;

const email = z.string().trim().toLowerCase().email().max(100);
// The upper bound keeps hashing cost predictable.
const signupBody = z.object({
  name: z.string().trim().min(1).max(100),
  email,
  password: z.string().min(8).max(128),
});
const signinBody = z.object({
  userEmail: z.string().optional(),
  userPassword: z.string().max(128).optional(),
  email: z.string().optional(),
  password: z.string().max(128).optional(),
});
const categoryBody = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).nullish(),
  category_color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullish(),
  iconname: z.string().regex(/^[a-z]{1,50}$/).nullish(),
  user_id: z.string().nullish(),
});

const limitAttempts = createMiddleware<App>(async (c, next) => {
  const { success } = await c.env.AUTH_LIMIT.limit({ key: c.req.header("CF-Connecting-IP") ?? "unknown" });
  if (!success) throw fail(429, "Хэт олон оролдлого хийлээ. Нэг минут хүлээгээд дахин оролдоно уу.");
  await next();
});

async function createSession(db: D1Database, userId: string) {
  const token = newToken();
  const now = Date.now();
  await db.batch([
    db.prepare("DELETE FROM sessions WHERE user_id = ? AND expires_at <= ?").bind(userId, new Date(now).toISOString()),
    db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
      .bind(await hashToken(token), userId, new Date(now + SESSION_DAYS * 86_400_000).toISOString()),
  ]);
  return token;
}

export const auth = new Hono<App>();

auth.post("/signup", limitAttempts, async (c) => {
  const body = await readBody(c, signupBody);
  const now = new Date().toISOString();
  let row: UserRow | null;
  try {
    row = await c.env.DB.prepare(
      "INSERT INTO users (id, email, name, password, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?) RETURNING *",
    ).bind(crypto.randomUUID(), body.email, body.name, await hashPassword(body.password), now, now).first<UserRow>();
  } catch (error) {
    if (isDuplicate(error)) throw fail(400, "Энэ и-мэйл хаяг бүртгэлтэй байна");
    throw error;
  }
  const token = await createSession(c.env.DB, row!.id);
  return c.json({ message: "success", user: publicUser(row!), token }, 201);
});

auth.post("/signin", limitAttempts, async (c) => {
  const body = await readBody(c, signinBody);
  const targetEmail = (body.userEmail || body.email)?.trim().toLowerCase();
  const password = body.userPassword || body.password;
  if (!targetEmail || !password) throw fail(400, "И-мэйл, нууц үгээ оруулна уу");

  const row = await c.env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(targetEmail).first<UserRow>();
  if (!(await verifyPassword(password, row?.password)) || !row) throw fail(400, "И-мэйл эсвэл нууц үг буруу байна");
  return c.json({ message: "success", user: publicUser(row), token: await createSession(c.env.DB, row.id) });
});

auth.post("/signout", requireUser, async (c) => {
  const token = c.req.header("Authorization")!.slice("Bearer ".length);
  await c.env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await hashToken(token)).run();
  return c.json({ message: "success" });
});

for (const path of ["/addCategory", "/category"]) {
  auth.post(path, requireUser, async (c) => {
    const body = await readBody(c, categoryBody);
    const userId = c.get("userId");
    assertSelf(userId, body.user_id);
    const now = new Date().toISOString();
    const category = await c.env.DB.prepare(
      `INSERT INTO category (id, name, description, category_color, iconname, user_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`,
    ).bind(crypto.randomUUID(), body.name, body.description || body.name, body.category_color || "#0166FF",
      body.iconname || "home", userId, now, now).first();
    return c.json({ message: "success", category }, 201);
  });
}

for (const path of ["/getCategory", "/category"]) {
  // Without a session only the default categories are returned.
  auth.get(path, async (c) => {
    const userId = await sessionUser(c);
    const requested = c.req.query("user_id");
    if (requested && !userId) throw fail(401, "Нэвтэрнэ үү");
    if (userId) assertSelf(userId, requested);
    const { results } = await c.env.DB.prepare(
      "SELECT * FROM category WHERE user_id IS NULL OR user_id = ? ORDER BY created_at ASC",
    ).bind(userId).all();
    return c.json({ message: "Category", data: results });
  });
}
