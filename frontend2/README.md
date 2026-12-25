# Geld

Personal finance tracker on Cloudflare: `backend` is the API Worker (`geld-api`, D1 + R2) and `frontend2` is a
static Next.js export served by the `geld` Worker. No secrets are needed.

- Local: `npm install` in both folders; in `backend` run `npm run db:migrate:local` and `npm run dev` (port 8787);
  in `frontend2` run `npm run dev` (port 3000)
- Production, once: in `backend` run `npx wrangler d1 create geld`, copy its id into `backend/wrangler.jsonc`, then
  `npx wrangler r2 bucket create geld-media`
- Production, each release: `npm run db:migrate` in `backend`, then `npm run deploy` in the project root
