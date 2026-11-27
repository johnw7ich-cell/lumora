# Lumora LED — deploy status (2026-11-28 ~01:20 CST)

## Live and verified
- Repo: https://github.com/johnw7ich-cell/lumora — main @ 774cb5d (14 files + URL fix)
- Cloudflare Pages project `lumora` (dennussio's account, id 477fc1a9…) — https://lumora-du0.pages.dev
- Homepage: HTTP 200, 10,094 bytes, contains "Lumora LED", Eye & Spectrum section, product grid
- app.js: HTTP 200
- POST /api/checkout with {} → 503 `{"error":"Checkout is not configured yet (store database missing)..."}`
  — Functions ARE bundled (JSON, not homepage HTML) and checkout FAILS CLOSED as designed.
- POST /api/order-status → 500 `{"error":"Supabase is not configured..."}` — same proof.

## Still needs Joh (nothing below is done)
1. **Supabase project `lumora`** — no CLI/connector exists here, so Joh creates it
   in the dashboard (org `joy` if asked), runs `supabase/schema.sql` then
   `supabase/seed.sql` in the SQL Editor, and notes Project URL + service_role key.
2. **Cloudflare env vars (Production, project `lumora`)**: `SUPABASE_URL`,
   `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY` (live), `STRIPE_WEBHOOK_SECRET`.
   Optional: `RESEND_API_KEY`.
3. **Stripe** — live secret key + webhook endpoint
   `https://lumora-du0.pages.dev/api/stripe-webhook` (events:
   `checkout.session.completed`, `checkout.session.expired`). Decide whose
   Stripe account is the merchant of record (Cuppa uses Jem Fong's; Lumora's is undecided).
4. **Resend sender** — replace `FROM_EMAIL` in `functions/api/stripe-webhook.js`
   (currently `hello@lumora-led.example` placeholder) once the store email is set.
5. **Prices** — all 8 `usd_base` values in `supabase/seed.sql` are DRAFTS
   (AliExpress cost × ~2.5–3). Confirm final prices before real orders.
6. **Delivery policy** — draft in `functions/api/_lib.js` (UK/IE free over £30/€35,
   else £4.99/€5.99; US free over $75, else $9.99). Confirm.
7. **Test payment** — NOT run. After keys are set: one small live payment
   approved by Joh, verify the order flips pending → paid, then refund.
8. **US sales** — blocked by design (all `us_ok = false`, no verified UL/ETL).
   Flip per SKU only after the UL/ETL file is verified.
9. **Domain** — NOT bound (user: domain later).
10. **Expansion categories** (bulbs, cables, power strips, smart plugs, sensor
    lights) — researched, NOT added. Follow-up.

## Notes
- Cart rendering in a real browser not yet checked (JS passes node --check,
  app.js serves 200). Verify in a browser before announcing the store.
- Project subdomain is `lumora-du0.pages.dev`, not `lumora.pages.dev`
  (Cloudflare assigned the suffix); code and docs use the real URL.
