import type { Context } from "hono";
import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import { hashToken } from "./password";

export type App = {
  Bindings: { DB: D1Database; MEDIA: R2Bucket; AUTH_LIMIT: RateLimit; FRONTEND_ORIGIN: string };
  Variables: { userId: string };
};

export const fail = (status: 400 | 401 | 403 | 404 | 413 | 429, message: string) => new HTTPException(status, { message });

/** The signed-in user's id, or null when the request carries no valid session. */
export async function sessionUser(c: Context<App>) {
  const token = c.req.header("Authorization")?.match(/^Bearer ([0-9a-f]{64})$/)?.[1];
  if (!token) return null;
  const session = await c.env.DB.prepare("SELECT user_id FROM sessions WHERE token_hash = ? AND expires_at > ?")
    .bind(await hashToken(token), new Date().toISOString())
    .first<{ user_id: string }>();
  return session?.user_id ?? null;
}

export const requireUser = createMiddleware<App>(async (c, next) => {
  const userId = await sessionUser(c);
  if (!userId) throw fail(401, "Please sign in");
  c.set("userId", userId);
  await next();
});

/** The API still accepts a user_id in its paths and bodies, but only the caller's own. */
export function assertSelf(userId: string, requested: unknown) {
  if (requested !== undefined && requested !== null && requested !== userId) throw fail(403, "Forbidden");
}

export async function readBody<T extends z.ZodType>(c: Context<App>, schema: T): Promise<z.output<T>> {
  const result = schema.safeParse(await c.req.json().catch(() => null));
  if (result.success) return result.data;
  const { path, message } = result.error.issues[0];
  throw fail(400, path.length ? `${path.join(".")}: ${message}` : "Invalid request body");
}

export const isDuplicate = (error: unknown) => error instanceof Error && error.message.includes("UNIQUE constraint failed");
