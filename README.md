# Vhiks Luxe

Luxury fragrance storefront — Next.js 16 PWA with a full admin panel, demo-mode fallbacks and env-gated integrations.

**Demo mode works with zero configuration.** Every integration (database, payments, email, storage, push) activates only when its env vars are present; otherwise the app falls back to seed data and local files.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

Admin panel at `/admin` — demo credentials:

| Field    | Value                         |
| -------- | ----------------------------- |
| Email    | `admin@vhiksluxe.com`      |
| Password | `Vhiks!2026`                 |

Production:

```bash
npm run build
npm start
```

## Scripts

| Command             | Purpose                                    |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Dev server (Turbopack)                     |
| `npm run build`     | Production build                           |
| `npm start`         | Serve the production build                 |
| `npm run lint`      | ESLint                                     |
| `npm run db:push`   | Push Drizzle schema to the database        |
| `npm run db:migrate`| Run migrations                             |
| `npm run db:studio` | Drizzle Studio (browse tables)             |
| `npm run auth:secret` | Generate `AUTH_SECRET` into `.env.local` |

## Environment variables

Create `.env.local` (gitignored). All vars are optional — each one unlocks a feature.

| Variable                          | Unlocks                              | Notes |
| --------------------------------- | ------------------------------------ | ----- |
| `AUTH_SECRET`                     | Admin login in production            | `npm run auth:secret` |
| `DATABASE_URL`                    | Neon Postgres (users, orders, etc.)  | Pooled connection string |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Google sign-in                    | Both must be set |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` / `PAYSTACK_SECRET_KEY` | Real card payments | Without them, checkout runs in demo mode |
| `BREVO_API_KEY`                   | Transactional email (orders, reset)  | Without it, emails are logged no-ops |
| `R2_ACCOUNT_ID` / `R2_ACCESS_KEY` / `R2_SECRET_KEY` / `R2_BUCKET` / `R2_PUBLIC_URL` | Image uploads from admin | S3-compatible presigned PUT |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` | Web push subscriptions | `npx web-push generate-vapid-keys` |
| `NEXT_PUBLIC_SITE_URL`            | Absolute URLs (sitemap, OG, robots)  | Defaults to `https://vhiksluxe.com` |

## Setting up integrations

### Neon (database)

1. Create a project at [neondatabase.com](https://neondatabase.com) — the free tier is enough.
2. Copy the **pooled** connection string into `DATABASE_URL`.
3. Push the schema: `npm run db:push`.
4. Sign in to `/admin` — with a database present, users live in Postgres (bcrypt hashes) instead of the seeded demo directory.

### Auth.js (admin login)

- `npm run auth:secret` writes `AUTH_SECRET` to `.env.local`.
- Credentials login works out of the box (seeded admin above).
- Google: create OAuth credentials in Google Cloud Console, enable the Gmail API, set the redirect URI to `{SITE_URL}/api/auth/callback/google`, then add `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.

### Paystack (payments)

1. Create an account at [paystack.com](https://paystack.com) → Settings → API Keys.
2. Add `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` (public) and `PAYSTACK_SECRET_KEY` (secret).
3. Set a webhook URL: `{SITE_URL}/api/paystack/webhook` (HMAC-SHA512 verified).
4. Without keys, checkout completes in demo mode and orders are marked paid locally.

### Brevo (email)

1. Create an API key at [brevo.com](https://brevo.com) → SMTP & API → API Keys.
2. Add `BREVO_API_KEY`. Emails sent: order confirmation, status updates, password reset, newsletter welcome, restock alert.
3. Without the key, emails are logged as no-ops and the flow continues.

### Cloudflare R2 (image uploads)

1. Create a bucket in the [Cloudflare dashboard](https://dash.cloudflare.com) → R2.
2. Create an API token with Object Read & Write → fill `R2_ACCOUNT_ID`, `R2_ACCESS_KEY`, `R2_SECRET_KEY`, `R2_BUCKET`.
3. Optional custom domain → `R2_PUBLIC_URL`.
4. Admin image uploads use presigned PUT (`POST /api/uploads`, admin-only) — files go straight from the browser to R2.

### Web push

```bash
npx web-push generate-vapid-keys
```

Add both keys to `.env.local`. The subscribe endpoint is `POST /api/push/subscribe`.

## Deploying (Vercel)

The app is serverless-ready: with `DATABASE_URL` set, **all state lives in Neon**
(orders + stock ledger in tables, admin state in the `app_state` KV) and the
`.data/` file fallback is only used in demo mode (empty `.env`). Schema was
pushed from this machine via `npm run db:push` — re-run it after any change to
`src/lib/db/schema.ts`. `migrate-data.mjs` (idempotent) imports a `.data/`
backup into Neon if you ever need to re-seed.

1. Push the repo to GitHub → import it at [vercel.com/new](https://vercel.com/new)
   (framework auto-detects Next.js; build command `npm run build` is the default).
2. Add env vars (Project → Settings → Environment Variables):

   | Variable | Required |
   | --- | --- |
   | `DATABASE_URL` | yes — Neon **pooled** connection string |
   | `AUTH_SECRET` | yes — `npm run auth:secret` |
   | `NEXT_PUBLIC_SITE_URL` | yes — your `*.vercel.app` domain (or custom) |
   | `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` + `PAYSTACK_SECRET_KEY` | payments (test keys first) |
   | `BREVO_API_KEY` | transactional email (else logged no-ops) |

   `NEXT_PUBLIC_*` vars are baked in at **build** time — set them before the
   first deploy. Optional: Google OAuth, VAPID, R2 (all degrade gracefully).

3. Deploy. Smoke-test: `/`, `/shop`, place a test order, `/admin` login,
   `/profile` history.
4. Point the Paystack webhook at `https://YOUR-DOMAIN/api/paystack/webhook`
   and set the production domain in Google OAuth/Brevo when you go live.

Any persistent-disk Node host (Railway, Fly.io, a VPS) also works:
`npm ci && npm run build && npm start` — same env vars, `db:push` once.

## PWA install testing

The app ships a service worker (`public/sw.js`), manifest and offline page.

**Android (Chrome)**

1. Open the site → the install banner appears after a couple of visits, or menu → *Add to Home screen*.
2. Launch from the home screen — it opens standalone, splash veil plays.
3. Toggle airplane mode → reload → the `/offline` fallback page appears; navigations are served from cache.

**iOS (Safari)**

1. Open the site in Safari → Share → *Add to Home Screen*.
2. Launch from the home screen — no browser chrome, custom name/icon.
3. Note: iOS does not fire a beforeinstallprompt, so the in-app banner is Android-only; the Share-sheet path is the supported one.

**Install banner behaviour** — `InstallBanner` shows once per session, respects a dismissed flag in localStorage, and never appears when the app is already running standalone.

## Project layout

```
src/
  app/            # App Router pages, API routes, admin, sitemap, robots
  components/     # Feature components (product, cart, checkout, shell, …)
  lib/            # catalog, orders, checkout, admin-data, db, auth helpers
  auth.ts         # NextAuth config + requireAdmin()
  proxy.ts        # /admin route guard (Next 16 proxy, Node runtime)
public/           # icons, sw.js, manifest, products/, journal/, img/ (photos)
.data/            # demo-mode persistence (orders, alerts, subs) — gitignored
```

## Images

Product, journal and page photos are free-license stock from
[Pexels](https://www.pexels.com) served locally from `public/` (offline-safe).
They are placeholders until the real bottle shoot lands — replace files at the
same paths (e.g. `public/products/noir-oud.jpg`) and the site picks them up
automatically. Products without a photo fall back to the procedural SVG plate.

## Testing checklist

- [x] `npm run lint` passes
- [x] `npm run build` passes (all routes prerender or opt out correctly)
- [x] Admin sign-in → dashboard → all 8 admin pages render
- [x] Signed-out `/admin/*` redirects to login
- [x] Checkout → order created → reference lookup → payment verify (demo)
- [x] Content pages, journal articles, sitemap.xml, robots.txt serve 200
- [x] Uploads/push return 501 without env, 401 without admin session
- [ ] Lighthouse PWA audit (run against a deployed URL)
- [ ] Real-phone install test (Android Chrome + iOS Safari steps above)
