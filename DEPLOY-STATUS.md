# Lumora LED — deploy status (2026-11-28 ~01:51 CST)

## Live and verified
- Repo: https://github.com/johnw7ich-cell/lumora — main @ ccb32ac (neo hero + FAQ bot)
- Cloudflare Pages project `lumora` (dennussio's account, id 477fc1a9…) — https://lumora-du0.pages.dev
- Homepage: HTTP 200, 16,872 bytes; carousel (4 slides, dots + arrows), FAQ bot widget, Eye & Spectrum directly below hero, product grid intact
- Hero images (NEO-MODERN set, verified live by exact byte size): living-room 506410B, kids-studying 468607B, restaurant 603292B, retail 526133B — all HTTP 200
- GET /api/faq → 200, Lumora FAQ list; POST /api/faq {"q":"how long does delivery take?"} → 200 matched:true, correct answer
- POST /api/order-status {} → 400 "Order number and email are required" (endpoint live; Supabase still unconfigured)
- app.js / styles.css: HTTP 200
- NOTE: an interim deploy (commit e0ffe33, cosy hero set) went live ~01:31 and was superseded ~01:36 by the neo deploy (ccb32ac). Cosy image bytes survive only in that commit's git history — they are NOT in the current deploy.

## What changed 2026-11-28 01:41–01:51 (user: "real product??" + 5 expansion categories)
- **Real product photos, not icons.** All 8 launch products + 16 new products now
  show a real photo downloaded from the verified AliExpress listing's main
  image (hosted in the repo under images/products/, never hotlinked). Every
  photo was viewed and checked against the product it represents. Full source
  list in `~/workspace/lumora-photo-sources.md`.
- **5 expansion categories added (24 products total):** LED bulbs (E27 4-pack,
  E27/B22/E14 10-pack, wide-voltage corn bulb), USB-C cables x4 (60W PD,
  Baseus 100W, braided 2.4A, right-angle 120W 6A), sensor lights x5 (cabinet,
  night light, PIR strip, bar light, Type-C 2-pack), smart plugs x3 (Tuya
  WiFi 16A, Tuya Zigbee 20A, SONOFF S60 UK), power strips x1 (UK 5-gang
  surge, Melery). No Lightning cables, no US strips/plugs (held — see below).
- **Per-product availability.** The old "US blocked for everything" rule is
  now per product: sensor lights + USB-C cables are ALL markets (low-voltage
  USB accessories, no mains UL/ETL applies); mains products stay UK/IE only
  until UL/ETL verified; the UK strip is UK only. The storefront disables
  add-to-cart per product and the checkout API enforces the same rule
  server-side via products.us_ok (functions/api/checkout.js:92).
- **Held back, reported:** (1) UK 6-way strip — no verified UK-only 6-way
  retail listing with a fetchable photo; candidates were universal-socket
  types (must not sell) or B2B LDNIO. (2) GU10 10-pack from the expansion
  list is the same product as the existing lumora-gu10-bulbs-10 — not
  duplicated. (3) Corn bulb is UK/IE only for now (mains E26, UL/ETL not
  verified) even though the E26 variant is listed. (4) T8 photo shows a
  T5/T8 tube bar (closest verified AliExpress listing) rather than a bare
  G13 retrofit tube. (5) Right-angle cable is listed as 120W 6A (as the
  listing shows), not 66W. (6) The 5-gang strip photo shows the 5-gang
  variant of the Melery listing; product named 5-gang to match.
- Prices: all 16 new products are DRAFTS (AliExpress cost × ~2.75, .99
  endings) in app.js + supabase/seed.sql — Joh to confirm, same as the
  original 8.
- **DEPLOYED + VERIFIED LIVE 2026-11-28 ~01:56:** repo main @ 283eede
  (27 blobs), Cloudflare deploy OK (27 files, 9 already uploaded).
  Homepage 200 (16,869B); live app.js contains 24 images/products/ refs +
  new SKUs + CAT_ORDER + isBlocked; live styles.css contains .cat-head +
  .art img rules; all 22 product images 200 with exact byte sizes matching
  the repo files; shop sub text updated live.

## What changed 2026-11-28 01:32–01:36 (user's update)
- Hero images swapped to the neo-modern set (same 4 scenes, airy modern architecture); cosy files deleted from the working tree.
- FAQ bot added, same pattern as Cuppa Panda's: floating 💡 widget, `functions/api/faq.js` (GET list + POST keyword match, Lumora policies, $0 rule-based), client-side fallback answers, order lookup by order number + email via the existing /api/order-status, refunds/disputes route to hello@lumora-led.example (placeholder). No new backend secrets. NOTE: bot order lookup is email-only — Lumora's /api/order-status takes {order_no, email}, no postcode field.
- Background restyled CSS-only: wider wrap (1140px), section padding 52px, hairline dividers between sections, larger hero padding. Brand colours, headline, products, prices, cart, checkout untouched.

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
