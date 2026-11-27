# Lumora LED — standalone LED lighting store

Standalone store for the UK, Ireland and the US. se7enus TikTok (@se7enus)
drives traffic to it. Static storefront (no build step) + Cloudflare Pages
Functions + Supabase + Stripe Checkout.

## Stack

- **GitHub**: `johnw7ich-cell/lumora` (branch `main`)
- **Hosting**: Cloudflare Pages project `lumora` → `https://lumora-du0.pages.dev`
- **Database**: Supabase project `lumora` (to be created — see below)
- **Payments**: Stripe hosted Checkout (live keys pending — see below)
- **Domain**: NOT bound yet (user: domain later)

## Prices — DRAFT, Joh must confirm

`supabase/seed.sql` holds `usd_base` per product. Display price =
`floor(usd_base × rate) + 0.99` (GBP 0.75 / EUR 0.86 / USD 1).
Drafts are AliExpress sourcing cost × ~2.5–3, rounded to .99.
Do NOT treat them as final — confirm each price before taking real orders.

## US sales — BLOCKED at launch (by design)

No product has a verified UL/ETL listing yet, so every `products.us_ok`
is `false`. The storefront disables US add-to-cart and the checkout API
refuses US orders for those SKUs. Flip `us_ok` to true per SKU only after
the UL/ETL file is verified.

## Delivery policy — DRAFT, Joh to confirm

UK & Ireland: FREE over £30 / €35, otherwise £4.99 / €5.99.
US: FREE over $75, otherwise $9.99. Delivery 10–15 days.
(Implemented in `functions/api/_lib.js` `shippingFor` + `app.js`.)

## Setup (needs Joh)

### 1. Supabase — create project `lumora`
1. Supabase dashboard → New Project → name `lumora` (org `joy` if asked).
2. SQL Editor → run `supabase/schema.sql`, then `supabase/seed.sql`.
   (RLS is enabled in schema.sql from day one — anon reads active products only.)
3. Project Settings → API → note the Project URL and the `service_role` key.

### 2. Stripe — live keys
1. Stripe dashboard (live mode) → Developers → API keys → Secret key.
2. Webhooks → Add endpoint: `https://lumora-du0.pages.dev/api/stripe-webhook`,
   events `checkout.session.completed` + `checkout.session.expired` → note the
   signing secret (`whsec_...`).
3. No test charges have been run. First live test must be a small real
   payment approved by Joh, then refunded.

### 3. Cloudflare Pages — env vars (Production)
Set in the `lumora` project → Settings → Environment variables:
`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`,
`STRIPE_WEBHOOK_SECRET`. Optional: `RESEND_API_KEY` (order emails).
Until Supabase + Stripe keys are set, `/api/checkout` returns 503
"Checkout is not configured yet" — fail closed, never a fake success.

### 4. Resend (optional, for order emails)
Verify the store sender domain in Resend, set `RESEND_API_KEY`, and replace
`FROM_EMAIL` in `functions/api/stripe-webhook.js` (currently a placeholder).
Without it, payments still work — emails are skipped and logged.

## Deploy

```bash
python3 ~/workspace/lumora-stack/tools/deploy_lumora.py
```

Runs wrangler from inside the site dir (functions/ only bundles from the
site root). Then verify live: `curl https://lumora-du0.pages.dev/` → 200 and
the Lumora homepage; `curl -X POST https://lumora-du0.pages.dev/api/checkout
-H 'content-type: application/json' -d '{}'` → 503 while unconfigured
(checkout fail-closed proof), 400 once configured.

## Files

- `index.html` / `product.html` / `styles.css` / `app.js` — storefront, region switcher
  (UK/IE/US), persistent cart, Eye & Spectrum section, order lookup; product.html is
  the single PDP template (`/product?sku=<sku>`) rendering from app.js PRODUCTS.
- `functions/api/_lib.js` — rates, charm pricing, shipping, Supabase helper.
- `functions/api/checkout.js` — server-side price check, pending order,
  Stripe Checkout Session. Fail closed without keys.
- `functions/api/stripe-webhook.js` — signature verify, idempotent paid flip.
- `functions/api/order-status.js` — order lookup by number + email.
- `supabase/schema.sql` / `seed.sql` — tables with RLS on from day one.
