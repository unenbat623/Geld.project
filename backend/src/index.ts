import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";
import { secureHeaders } from "hono/secure-headers";
import { fail, type App } from "./app";
import { auth } from "./auth";
import { transactions } from "./transactions";
import { uploads, users } from "./users";

const LOCALHOST = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

// Express accepted a trailing slash, and the frontend posts to "/transactions/".
const app = new Hono<App>({ strict: false });

// Avatars are shown by the frontend, which is on another origin.
app.use(secureHeaders({ crossOriginResourcePolicy: "cross-origin" }));
app.use(cors({
  origin: (origin, c) => (origin === c.env.FRONTEND_ORIGIN || LOCALHOST.test(origin) ? origin : null),
  allowHeaders: ["Authorization", "Content-Type"],
  allowMethods: ["GET", "POST", "PUT", "DELETE"],
  maxAge: 86400,
}));

app.get("/", (c) => c.json({ message: "Geld Backend API is running smoothly." }));

app.get("/images/*", async (c) => {
  const object = await c.env.MEDIA.get(c.req.path.slice(1));
  if (!object) throw fail(404, "Not found");
  return c.body(object.body, 200, {
    "Content-Type": object.httpMetadata?.contentType ?? "application/octet-stream",
    // Every upload gets a new name, so a stored image never changes.
    "Cache-Control": "public, max-age=31536000, immutable",
    ETag: object.httpEtag,
  });
});

const jsonLimit = bodyLimit({ maxSize: 32 * 1024, onError: () => { throw fail(413, "Request is too large"); } });

for (const prefix of ["", "/api"]) {
  app.route(`${prefix}/image`, uploads);
  for (const [path, routes] of [["/auth", auth], ["/users", users], ["/transactions", transactions]] as const) {
    app.use(`${prefix}${path}/*`, jsonLimit);
    app.route(`${prefix}${path}`, routes);
  }
}

app.notFound((c) => c.json({ message: "Not found" }, 404));
app.onError((error, c) => {
  if (error instanceof HTTPException) return c.json({ message: error.message }, error.status);
  console.error(error);
  return c.json({ message: "Something went wrong. Please try again." }, 500);
});

export default app;
