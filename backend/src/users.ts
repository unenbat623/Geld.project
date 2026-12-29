import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { assertSelf, fail, isDuplicate, readBody, requireUser, type App } from "./app";

export type UserRow = {
  id: string;
  name: string;
  email: string;
  password: string;
  avatar_img: string | null;
  currency_type: string;
  balance: number;
  bio: string | null;
  created_at: string;
  updated_at: string;
};

export const publicUser = ({ password: _, ...user }: UserRow) => user;

const userBody = z.object({
  name: z.string().trim().min(1).max(100).nullish(),
  email: z.string().trim().toLowerCase().email().max(100).nullish(),
  currency_type: z.enum(["MNT", "USD", "EUR", "CNY", "JPY", "GBP", "KRW"]).nullish(),
  balance: z.preprocess((v) => (v === "" || v === null ? undefined : v), z.coerce.number().min(-1e15).max(1e15).optional()),
  avatar_img: z.string().max(200).nullish(),
  bio: z.string().max(1000).nullish(),
});

export const users = new Hono<App>();
users.use("/:userId", requireUser);

users.get("/:userId", async (c) => {
  assertSelf(c.get("userId"), c.req.param("userId"));
  const row = await c.env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(c.get("userId")).first<UserRow>();
  if (!row) throw fail(404, "Хэрэглэгч олдсонгүй");
  return c.json({ message: "success", user: publicUser(row) });
});

users.put("/:userId", async (c) => {
  const userId = c.get("userId");
  assertSelf(userId, c.req.param("userId"));
  const body = await readBody(c, userBody);
  // Only an image this user uploaded; replacing it later deletes the stored file.
  if (body.avatar_img && !new RegExp(`^/images/${userId}/[\\w-]+\\.\\w+$`).test(body.avatar_img)) {
    throw fail(400, "avatar_img: Invalid image");
  }
  try {
    const row = await c.env.DB.prepare(
      `UPDATE users SET
         currency_type = COALESCE(?, currency_type),
         balance = COALESCE(?, balance),
         name = COALESCE(?, name),
         email = COALESCE(?, email),
         avatar_img = COALESCE(?, avatar_img),
         bio = COALESCE(?, bio),
         updated_at = ?
       WHERE id = ? RETURNING *`,
    ).bind(body.currency_type ?? null, body.balance ?? null, body.name ?? null, body.email ?? null,
      body.avatar_img || null, body.bio ?? null, new Date().toISOString(), userId).first<UserRow>();
    if (!row) throw fail(404, "Хэрэглэгч олдсонгүй");
    return c.json({ message: "success", user: publicUser(row) });
  } catch (error) {
    if (isDuplicate(error)) throw fail(400, "Энэ и-мэйл хаяг бүртгэлтэй байна");
    throw error;
  }
});

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

/** Trusts the file's own bytes, not the name or type the browser sent. */
function imageType(bytes: Uint8Array) {
  const magic = Array.from(bytes.subarray(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
  if (magic.startsWith("ffd8ff")) return { ext: "jpg", mime: "image/jpeg" };
  if (magic.startsWith("89504e470d0a1a0a")) return { ext: "png", mime: "image/png" };
  if (/^47494638(37|39)61/.test(magic)) return { ext: "gif", mime: "image/gif" };
  if (/^52494646.{8}57454250/.test(magic)) return { ext: "webp", mime: "image/webp" };
  return null;
}

export const uploads = new Hono<App>();

uploads.post(
  "/upload/:userId",
  requireUser,
  bodyLimit({
    maxSize: MAX_IMAGE_BYTES + 16 * 1024,
    onError: () => { throw fail(413, "Зураг 4 MB-аас ихгүй байна"); },
  }),
  async (c) => {
    const userId = c.get("userId");
    assertSelf(userId, c.req.param("userId"));
    const file = await c.req.formData().then((form) => form.get("image") as unknown, () => null);
    if (!(file instanceof File) || !file.size) throw fail(400, "Зураг сонгоно уу");
    if (file.size > MAX_IMAGE_BYTES) throw fail(413, "Зураг 4 MB-аас ихгүй байна");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = imageType(bytes);
    if (!type) throw fail(400, "JPEG, PNG, GIF эсвэл WebP зураг сонгоно уу");

    const previous = await c.env.DB.prepare("SELECT avatar_img FROM users WHERE id = ?")
      .bind(userId).first<string>("avatar_img");
    const key = `images/${userId}/${crypto.randomUUID()}.${type.ext}`;
    await c.env.MEDIA.put(key, bytes, { httpMetadata: { contentType: type.mime } });
    await c.env.DB.prepare("UPDATE users SET avatar_img = ?, updated_at = ? WHERE id = ?")
      .bind(`/${key}`, new Date().toISOString(), userId).run();
    if (previous) await c.env.MEDIA.delete(previous.slice(1));
    return c.json({ message: "success", imageUrl: `/${key}` });
  },
);
