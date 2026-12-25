import { Hono } from "hono";
import { z } from "zod";
import { assertSelf, fail, readBody, requireUser, type App } from "./app";

type TransactionRow = {
  id: string;
  user_id: string;
  category_id: string | null;
  name: string;
  amount: number;
  transaction_type: "INC" | "EXP";
  description: string | null;
  created_at: string;
  updated_at: string;
  category_name: string | null;
  category_color: string | null;
  iconname: string | null;
  category_img: string | null;
};

const name = z.string().trim().min(1).max(100);
const amount = z.coerce.number().positive().max(1e15);
const type = z.enum(["INC", "EXP"]);
const description = z.string().max(1000);
// Stored as ISO 8601 UTC, so text order is also time order.
const date = z.string()
  .refine((value) => /^\d{4}-\d{2}-\d{2}/.test(value) && !Number.isNaN(Date.parse(value)), "Invalid date")
  .transform((value) => new Date(value).toISOString());
const blankToNull = (value: unknown) => (value === "" ? null : value);
const categoryId = z.preprocess(blankToNull, z.string().nullish());

const newTransaction = z.object({
  user_id: z.string().nullish(),
  category_id: categoryId,
  name,
  amount,
  transaction_type: z.preprocess(blankToNull, type.nullish()),
  description: description.nullish(),
  created_at: z.preprocess(blankToNull, date.nullish()),
});
const changedTransaction = z.object({
  category_id: categoryId,
  name: name.nullish(),
  // Null and "" mean "unchanged"; without this, coercion would turn them into 0.
  amount: z.preprocess((value) => (value === "" || value === null ? undefined : value), amount.optional()),
  transaction_type: z.preprocess(blankToNull, type.nullish()),
  description: description.nullish(),
  created_at: z.preprocess(blankToNull, date.nullish()),
});

async function assertCategory(db: D1Database, userId: string, id: string | null | undefined) {
  if (!id) return;
  const found = await db.prepare("SELECT 1 FROM category WHERE id = ? AND (user_id IS NULL OR user_id = ?)").bind(id, userId).first();
  if (!found) throw fail(400, "category_id: Unknown category");
}

export const transactions = new Hono<App>();
transactions.use(requireUser);

for (const path of ["/", "/user/:user_id"] as const) {
  transactions.get(path, async (c) => {
    const userId = c.get("userId");
    assertSelf(userId, c.req.param("user_id" as never));
    assertSelf(userId, c.req.query("user_id"));
    const { type, category_id, search } = c.req.query();

    let { results } = await c.env.DB.prepare(
      `SELECT tr.*, ct.name AS category_name, ct.category_color, ct.iconname, ct.category_img
       FROM transactions tr LEFT JOIN category ct ON tr.category_id = ct.id
       WHERE tr.user_id = ? ORDER BY tr.created_at DESC`,
    ).bind(userId).all<TransactionRow>();

    if (type && type.toUpperCase() !== "ALL") results = results.filter((t) => t.transaction_type === type);
    if (category_id && category_id !== "all") results = results.filter((t) => t.category_id === category_id);
    // Filtered here because SQLite only folds the case of ASCII letters, not Cyrillic.
    const text = search?.trim().toLowerCase();
    if (text) {
      results = results.filter((t) => [t.name, t.description, t.category_name].some((v) => v?.toLowerCase().includes(text)));
    }
    return c.json({ message: "success", transactions: results, count: results.length });
  });
}

for (const path of ["/total", "/total/:user_id"] as const) {
  transactions.on(path === "/total" ? ["GET", "POST"] : ["GET"], path, async (c) => {
    const userId = c.get("userId");
    assertSelf(userId, c.req.param("user_id" as never));
    assertSelf(userId, c.req.query("user_id"));
    const row = await c.env.DB.prepare(
      `SELECT u.balance, u.currency_type,
         COALESCE(SUM(CASE WHEN tr.transaction_type = 'INC' THEN tr.amount END), 0) AS income,
         COALESCE(SUM(CASE WHEN tr.transaction_type = 'EXP' THEN tr.amount END), 0) AS expense
       FROM users u LEFT JOIN transactions tr ON tr.user_id = u.id WHERE u.id = ? GROUP BY u.id`,
    ).bind(userId).first<{ balance: number; currency_type: string; income: number; expense: number }>();
    if (!row) throw fail(404, "User not found");
    return c.json({
      message: "success",
      totalIncome: row.income,
      totalExpense: row.expense,
      netBalance: row.balance + row.income - row.expense,
      initialBalance: row.balance,
      currency: row.currency_type,
    });
  });
}

transactions.get("/breakdown/:user_id", async (c) => {
  const userId = c.get("userId");
  assertSelf(userId, c.req.param("user_id"));
  const { results } = await c.env.DB.prepare(
    `SELECT COALESCE(ct.name, 'Other') AS name, COALESCE(ct.category_color, '#64748B') AS color, SUM(tr.amount) AS total
     FROM transactions tr LEFT JOIN category ct ON tr.category_id = ct.id
     WHERE tr.user_id = ? AND tr.transaction_type = 'EXP'
     GROUP BY ct.name, ct.category_color ORDER BY total DESC`,
  ).bind(userId).all<{ name: string; color: string; total: number }>();
  const totalExpense = results.reduce((sum, row) => sum + row.total, 0);
  const breakdown = results.map((row) => ({ ...row, percentage: ((row.total / totalExpense) * 100).toFixed(1) }));
  return c.json({ message: "success", breakdown, totalExpense });
});

transactions.post("/", async (c) => {
  const body = await readBody(c, newTransaction);
  const userId = c.get("userId");
  assertSelf(userId, body.user_id);
  await assertCategory(c.env.DB, userId, body.category_id);
  const at = body.created_at ?? new Date().toISOString();
  const transaction = await c.env.DB.prepare(
    `INSERT INTO transactions (id, user_id, category_id, name, amount, transaction_type, description, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`,
  ).bind(crypto.randomUUID(), userId, body.category_id ?? null, body.name, body.amount,
    body.transaction_type ?? "EXP", body.description ?? "", at, at).first();
  return c.json({ message: "success", transaction }, 201);
});

transactions.put("/:id", async (c) => {
  const body = await readBody(c, changedTransaction);
  const userId = c.get("userId");
  await assertCategory(c.env.DB, userId, body.category_id);
  const transaction = await c.env.DB.prepare(
    `UPDATE transactions SET
       name = COALESCE(?, name),
       description = COALESCE(?, description),
       amount = COALESCE(?, amount),
       transaction_type = COALESCE(?, transaction_type),
       category_id = COALESCE(?, category_id),
       created_at = COALESCE(?, created_at),
       updated_at = ?
     WHERE id = ? AND user_id = ? RETURNING *`,
  ).bind(body.name ?? null, body.description ?? null, body.amount ?? null, body.transaction_type ?? null,
    body.category_id ?? null, body.created_at ?? null, new Date().toISOString(), c.req.param("id"), userId).first();
  if (!transaction) throw fail(404, "Transaction not found");
  return c.json({ message: "Transaction updated successfully", transaction });
});

transactions.delete("/:id", async (c) => {
  const { meta } = await c.env.DB.prepare("DELETE FROM transactions WHERE id = ? AND user_id = ?")
    .bind(c.req.param("id"), c.get("userId")).run();
  if (!meta.changes) throw fail(404, "Transaction not found");
  return c.json({ message: "Transaction deleted successfully" });
});
