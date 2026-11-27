# Lumora LED — deploy status (2026-11-28 ~02:05 CST)

## Live and verified
- Repo: https://github.com/johnw7ich-cell/lumora — main @ f5fd976 (story banners)
- Cloudflare Pages project `lumora` (dennussio's account, id 477fc1a9…) — https://lumora-du0.pages.dev

## What changed 2026-11-28 02:05–02:10 (user follow-up: story banners)
- **Category story banners swapped from raw AliExpress product photos
  (supplier text baked in, e.g. "GU10 10PCS") to scenario/lifestyle images**
  in the same neo-modern style as the hero images — no text in any of them,
  people in the scene. All 9 categories now have a scenario banner:
  Ceiling keeps hero-living-room.jpg; Downlights story-downlights.jpg
  (family living room, warm downlights); Bulbs story-bulbs.jpg (woman
  changing a bulb in a bedroom lamp); Strips story-strips.jpg (TV wall with
  RGB strips); Tubes story-tubes.jpg (bright workshop); Sensor
  story-sensor.jpg (warm hallway at night, person walking in); Cables
  story-cables.jpg (phone + laptop charging at a modern desk, braided cable
  visible); Plugs story-plugs.jpg (woman tapping a phone app, smart plug in
  wall socket); Power story-power.jpg (tidy desk in a lighting showroom,
  power strip under the desk, laptop + lamp plugged in).
- **Eye & Spectrum keeps its kids-studying image. Product CARD photos stay
  the real AliExpress photos** — only the big story banners changed.
- The 4 new images (sensor/cables/plugs/power) were generated and viewed
  before use — no text, correct scenes. All 8 story files renamed to clean
  names (story-*.jpg); the long media-generation-* names and their .json
  sidecars are removed from the working tree (the .json files survive only
  in git history from commit 5cb348f — the push tool cannot delete remote
  files; harmless metadata).
- **DEPLOYED + VERIFIED LIVE 2026-11-28 ~02:10:** repo main @ f5fd976,
  Cloudflare deploy OK. Homepage 200; all 8 story images 200 with EXACT
  byte sizes matching the repo files (downlights 428039, bulbs 533543,
  strips 499084, tubes 611403, sensor 374096, cables 514886, plugs 445494,
  power 515817); live app.js references all 8 story images.

## What changed 2026-11-28 02:00–02:05 (user: "pdp??")
- **Product detail pages (PDPs) for all 24 products.** Single template
  `product.html` + `renderPDP()` in app.js, rendering from the same PRODUCTS
  array as the grid — one source of truth for price, spec, variants and
  region rules; no second product list. Route: `/product?sku=<sku>`.
- **Each PDP shows:** large real product photo (images/products/, reused),
  name, category tag, price in the visitor's region currency (same pricing
  logic as the grid), variant selector (same CCT/length options), eye-comfort
  line for lighting products (Flicker-free · Low glare · CRI 90+ — the
  store's published eye-comfort standard, linked to Eye & Spectrum; not
  shown for cables/plugs/power strips, which are not lights), full spec list,
  delivery + returns policy (same text as the homepage), an "Ask the Lumora
  helper" button that opens the FAQ bot, related products from the same
  category (up to 4, linked to their PDPs; hidden where a category has only
  one product), and a working Add to basket (same cart as the grid).
- **Region rules respected:** PDP Add to basket uses the same isBlocked() /
  blockedLabel() / blockedNote() as the grid — US-blocked and UK-only
  products show the same note and a disabled button.
- **Cards link to PDPs:** photo + product name on every grid card (and every
  related card) link to the PDP; the Add to basket button is outside the
  link and keeps its current behaviour (adds to basket, never navigates).
- **Design:** Apple-style, consistent with the scroll layout — big slogan
  typography, airy sections; photo left / details right on desktop, stacked
  on mobile. Unknown SKU renders a "couldn't find that product" page with a
  link back to the shop.
- **Clean URLs:** Cloudflare Pages 308-redirects `*.html` to the extensionless
  path (verified: /index.html → /, /product.html?sku=… → /product?sku=…),
  so all card/related/sitemap links use `/product?sku=<sku>`. The file on
  disk stays product.html.
- **Sitemap:** sitemap.xml now lists the homepage + all 24 PDP URLs.
- **DEPLOYED + VERIFIED LIVE 2026-11-28 ~02:05:** repo main @ 973841f
  (commits 1a612bd + 973841f), Cloudflare deploy OK. Homepage 200; 8 PDP
  clean URLs checked live, all 200 (ceiling round, sensor cabinet, UK strip,
  RGB strip, Tuya plug, Baseus cable, corn bulb, T8 10-pack); live app.js
  contains renderPDP + clean PDP links; live sitemap has 24 clean PDP URLs;
  live styles.css has .pdp rules; GET /api/faq 200; POST /api/checkout 503
  (fail-closed, unconfigured — expected).
- **Headless render check (local copy of the deployed code, Chromium
  headless-shell):** PDP desktop 1440px (round ceiling light) + mobile 390px
  (sensor cabinet) screenshots viewed — breadcrumb, photo, name, price,
  variants, Add to basket, eye-comfort box, specs, delivery, Ask-bot button,
  related products all render; mobile stacks cleanly. Homepage DOM contains
  all 24 PDP links; invalid SKU renders the not-found page. NOTE: the
  headless shell cannot reach the public internet from this VM, so these are
  screenshots of the identical local code — the live site was verified
  separately by curl (above).
- **Not click-tested:** Add to basket on a PDP in a real browser (same
  addToCart code path as the grid); blocked-state rendering on a PDP in the
  US/IE region (shared isBlocked logic with the grid, screenshot-tested only
  in the default UK region).

## What changed 2026-11-28 01:52–02:05 (user follow-up: Apple-style scroll layout)
- Homepage: HTTP 200, 16,872 bytes; carousel (4 slides, dots + arrows), FAQ bot widget, Eye & Spectrum directly below hero, product grid intact
- Hero images (NEO-MODERN set, verified live by exact byte size): living-room 506410B, kids-studying 468607B, restaurant 603292B, retail 526133B — all HTTP 200
- GET /api/faq → 200, Lumora FAQ list; POST /api/faq {"q":"how long does delivery take?"} → 200 matched:true, correct answer
- POST /api/order-status {} → 400 "Order number and email are required" (endpoint live; Supabase still unconfigured)
- app.js / styles.css: HTTP 200
- NOTE: an interim deploy (commit e0ffe33, cosy hero set) went live ~01:31 and was superseded ~01:36 by the neo deploy (ccb32ac). Cosy image bytes survive only in that commit's git history — they are NOT in the current deploy.

## What changed 2026-11-28 01:52–02:05 (user follow-up: Apple-style scroll layout)
- **Apple-style scroll storytelling.** Hero carousel untouched at the top.
  Below it, Eye &amp; Spectrum and each of the 9 product categories is now a
  full-width story section: small eyebrow label, BIG bold slogan (clamp
  34–60px, tight tracking), one large 16:9 image, then the product grid.
  Slogans are one line each, taken from the site's own copy — no new claims,
  prices or certifications. Images are all reused from the project (the 4
  neo-modern hero images + real product photos); nothing new generated, no
  hotlinks.
- **Slogans:** Eye &amp; Spectrum "Easy on the eyes. Honest about the light."
  (kids-studying image); Ceiling "One light. The whole room."
  (living-room); Downlights "Focused light. Almost no glare."; Bulbs "Swap
  a bulb. Change the room."; Strips "16 million colours."; Tubes "Bright
  light for big spaces."; Sensor "Light where you step."; Cables "Fast
  charging for every day."; Plugs "Your sockets, now smart."; Power "One
  lead. The whole desk."
- **Reveal:** IntersectionObserver fade + rise on each story section, large
  images settle from a slight zoom (scale 1.05 → 1). Re-observed after every
  re-render (region switch rebuilds the grid). prefers-reduced-motion =
  everything visible immediately, no animation. No-JS / no-Observer fallback
  = visible (never stuck hidden).
- **Nothing removed or broken:** cart, checkout, FAQ bot, region switcher,
  hero carousel, spectrum chart + CCT table, product grid + per-product
  availability all unchanged in behaviour — layout/presentation only.
- **DEPLOYED + VERIFIED LIVE 2026-11-28 ~02:05:** repo main @ 82d6315
  (4 files), Cloudflare deploy OK (4 files, 32 already uploaded).
  Homepage 200 (17,185B); live app.js contains CAT_STORY + initReveals;
  live styles.css contains .slogan/.story-img/.reveal; live homepage
  contains hero-carousel, botBtn/botPanel, cart-btn, drawer, "Easy on the
  eyes"; GET /api/faq 200; all 4 hero images 200 with exact byte sizes.
- **Headless render check (local copy of the deployed code, Chromium
  headless-shell):** desktop 1440px + mobile 390px full-page screenshots
  viewed. Hero, Eye &amp; Spectrum (slogan, image, 4 cards, chart, table),
  all 9 category stories with slogans + large images + 24 product cards
  with real photos, prices, CCT/length buttons and Add to basket all render
  and settle at full opacity; mobile stacks single-column, slogans scale
  down; delivery, FAQ, order lookup and footer render at both widths; FAQ
  bot button visible. NOTE: the headless shell cannot reach the public
  internet from this VM (proxy), so the screenshots are of the identical
  local code served on localhost — the live site was verified separately by
  curl (above). NOTE 2: the spectrum CCT table scrolls horizontally inside
  its card at 390px — pre-existing (table was already that wide), not a
  regression from this redesign.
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

## What changed 2026-11-28 01:59–02:07 (photos + categories + Apple layout + PDPs + story banners)
- Real product photos on all 8 launch products (AliExpress listing photos, images/products/); 5 expansion categories added (24 products total); Apple-style scroll layout with big slogans + story banners; PDPs live at /product?sku=<sku> (product.html + app.js JS render, all 24 SKUs, card photo/name link to PDP, Add to basket stays on card). Deploys 283eede, 82d6315, f5fd976.
- Story banners swapped to scenario images (deploy f5fd976): ceiling living-room, downlights family room, bulbs bedroom, strips TV wall, tubes workshop, sensor hallway, cables desk, plugs app, power desk — all 200 live, exact byte sizes verified.
- PDP caveat: PDP renders client-side via app.js (product name NOT in static HTML); browser render check still outstanding, same as cart.

## What changed 2026-11-28 02:08–02:11 (ceiling + tube story swaps, deploy stall)
- Ceiling story banner: hero-living-room.jpg → hero-restaurant.jpg (commit 4d00539). T8 tube story banner: story-tubes.jpg (workshop) → hero-retail.jpg (commit 233f601).
- GitHub auto-deploy STALLED: both commits sat 4+ min with live site still serving old app.js (remote HEAD correct). Fixed by direct wrangler deploy from inside the site dir (deployment 36e95b6c) — live app.js then verified with both new images. Lesson recorded in ~/AGENTS.md: do not rely on git push alone; deploy direct + curl-verify.
- 4 new hero images generated + verified (gaming room, livestreaming room, home office, kids playroom) — in repo, carousel update in progress (8 slides).

## What changed 2026-11-28 02:12–02:14 (carousel 6 slides + menu bar)
- CHANGE OF PLAN (user): carousel total 7 slides, not 8. Added ONLY gaming room + livestreaming room (commit 53f5212); home-office + kids-playroom images stay in the repo, unused for now. 6 slides live: Living room, Homework, Restaurant, Showroom, Gaming room, Livestreaming room.
- Menu bar added above the hero (index.html + styles.css): Shop the range (#shop), Eye & Spectrum (#eyecare), se7enus pick (#cat-strip — new id on JS-rendered category sections in app.js, points at the Smart RGB Strip section), FAQ (#faq), Track order (#lookup). Cream background, minimal, horizontal scroll on mobile; header/region/basket untouched. scroll-margin-top 100px added so anchors land below the sticky header.
- 7th slide (combined Black Friday & Christmas sale) NOT built — user has not confirmed the offer; no discount invented. Pending his offer details.
- Deploy: git push 53f5212 + direct wrangler deploy (deployment 152fb441). Verified live: homepage 200, all 6 hero images in live index.html, gaming 200/527829B, livestream 200/526356B, menu bar + all 5 links present, /api/faq 200, live app.js ceiling = restaurant (stall fix confirmed live), cat- id present.

## What changed 2026-11-28 02:23–02:30 (Black Friday + Christmas 30% sale, slide swap, category jump menu)
- TRUE SLIDE COUNT (live index.html, verified before the swap): 6 slides, 6 dots. The "7 dots" in the user's screenshots was the `.dots` container inflating a naive `class="dot` grep (6 dot buttons + 1 container). After the swap the total is still 6.
- Slide swap (commit 7557743, wrangler deploy 9da081ce): gaming-room + livestreaming-room slides REMOVED (image files left in repo, unreferenced); Black Friday slide (hero-blackfriday.jpg, 503,871B, dark festive living room, shopping bags + gifts) + Christmas slide (hero-christmas.jpg, 582,568B, family decorating a lit tree) ADDED. Captions link to #shop: "Black Friday Sale — 30% off, ends Nov 30" / "Christmas Sale — 30% off, ends Dec 25".
- 30% off is REAL, storewide, all regions: app.js SALE_FACTOR 0.7, SALE_END 2026-12-25T23:59:59Z, one shared priceCents() so cards, PDP, related items and cart subtotal always agree; display is sale price + struck-through original + −30% badge (priceHTML), cart lines show sale total + struck original, cart totals show a "You save (30% off)" row. Server-side functions/api/_lib.js applies the identical 0.7 factor + same cutoff in unitCents(); checkout.js records the saving in discount_cents and charges the sale price via Stripe. Base prices (app.js usd, seed usd_base) unchanged.
- End-date behaviour: discount runs through Dec 25, 2026 23:59 UTC, then full prices return automatically (date check in both storefront and checkout). Black Friday slide hides after Nov 30, 2026 23:59 UTC, Christmas slide after Dec 25, 2026 23:59 UTC (client-side data-sale-end filter in initCarousel; expired slides AND their dots are removed so dots match visible slides).
- Category jump menu: chip row directly under the menu bar (Ceiling, Downlights, Bulbs, LED strips, Tubes, Sensor lights, Charging cables, Smart plugs, Power strips) linking to #cat-<cat>; all 9 anchors exist (JS-rendered story sections carry id="cat-<cat>"). Horizontally scrollable on mobile. Existing menu bar untouched.
- Verified: syntax (node --check app.js + functions as .mjs); pricing math in node before/after cutoff — storefront and server agree exactly (GBP 19.99 → £10.49 sale / £14.99 orig; USD 24.99 → $17.49 / $24.99; EUR 29.99 → €18.19 / €25.99; after Dec 25 full price returns both sides); headless render of local build — 24 sale badges, 24 struck-through originals on homepage, PDP shows £10.49 + £14.99 struck through; live curl — homepage 200, 6 slides + 6 dots, 0 gaming/livestream refs, both sale images 200 exact byte sizes, chip row + all 9 anchors present, live app.js contains SALE_FACTOR/saleActive/priceHTML + Dec 25 cutoff, /api/faq 200.
- NOT verified: live checkout amount end-to-end — checkout still correctly fail-closed (503, no Supabase project/keys yet), so the Stripe session amount check awaits Supabase setup. Cart drawer display is code-verified via the shared helpers (same priceHTML/lineTotalHTML as cards/PDP), not separately browser-rendered. The expiry auto-hide (Nov 30 / Dec 25) is code-verified, not time-travel tested in a browser.

## What changed 2026-11-28 02:32 (All products jump menu, commit 1d4bb07, wrangler deploy 2795ff46)
- Menu bar now has ONE "All products ▾" dropdown immediately after "Track order". Panel is built in JS from PRODUCTS (single source of truth): all 24 products grouped under 9 category headings; headings link to #cat-<cat>, products link to /product?sku=<sku>. Opens on hover (desktop) / tap (touch), closes on outside click and Escape, aria-expanded on the button. Panel is 3 columns desktop / 2 columns mobile, max-height 72vh scrollable.
- Category chip row below the menu bar REMOVED (markup + CSS). Menu bar links, header, region switcher, basket, prices, cart, checkout, FAQ bot and sale logic untouched.
- Verified: headless DOM has 24 drop-item + 9 drop-cat links, 0 chip-row refs; desktop + mobile renders viewed (closed + open); live homepage 200, "All products" present, chip row gone, live app.js has the dropdown code, /api/faq 200. Hover/click/Escape behaviour is code-verified, not clicked in a real browser.

## 2026-11-28 03:04 — T8 re-source (option B)
- Commit 95657a6, wrangler deploy 920fe7c3. New listing: AliExpress 2251801777724637 (Stareyes 18W 120cm G13, 1700lm, AC170-265V, 60pc lot $464.46 = $7.74/pc).
- Photo images/products/t8-tube.jpg replaced (800x800, 52,123B) — bare G13 tube verified by viewing.
- Draft prices: 2-pack $42.99, 10-pack $212.99 (x2.75 on pack cost, DRAFTS). Spec "18W each · G13 · 1,700 lm · AC170–265V"; CCT Warm White / Cool White. FAQ rewritten — no Type A/B claim. Verified live: photo 200/52,123B, app.js spec + prices, /api/faq new answer.

- 2026-11-28 ~03:20 — se7enus picks page LIVE (commit d3edd0b, deploy 6c710fcf): new /se7enus.html — featured Smart RGB Strip 5m (same localStorage cart via app.js addToCart, sale price via priceHTML, UK £13.29 / was £18.99) + ranked Top 10 (1–10) with real Top10-video photos (images/se7enus-01…10.jpg), affiliate links out (6× Amazon ?tag=rainingbubbletea-20, rel=sponsored; Voltter for Galaxy; lezyne.com for Lezyne), no buy link for #7 Cinnamoroll / #9 Lucky Seven (no verified ASIN), #ad disclosure + "Prices as listed 11 Nov 2026" labels, 30% off only on the strip. Menu "se7enus pick" now points to /se7enus.html (index.html, one line). Verified live: page 200 (via /se7enus clean-URL redirect), all 10 names + disclosure + strip wiring in live HTML, all 10 images 200, headless render checked (strip price renders, button enabled, grid clean). Note: the 10 images were swept into the repo by the T8 agent's commit e90719b before this push; this push carried only index.html + se7enus.html. Galaxy photo is the seller lifestyle shot with a child sleeping (Joh: keep for now).
