// Lumora LED storefront — cart, region, checkout.
// Prices shown here are DISPLAY prices only (floor(usd_base * rate) + 0.99).
// The checkout API re-reads prices from Supabase server-side; the browser
// price is never trusted. Draft prices — Joh to confirm final prices.
const RATES = { GBP: 0.75, EUR: 0.86, USD: 1 };
const SYMBOLS = { GBP: '£', EUR: '€', USD: '$' };
const REGIONS = {
  UK: { currency: 'GBP', label: 'United Kingdom · 230V · Type G · £ GBP', country: 'United Kingdom' },
  IE: { currency: 'EUR', label: 'Ireland · 230V · Type G · € EUR', country: 'Ireland' },
  US: { currency: 'USD', label: 'United States · 120V · Type A/B · $ USD', country: 'United States' },
};
const FREE_SHIP_THRESHOLD = { GBP: 3000, EUR: 3500, USD: 7500 };
const FLAT_SHIPPING = { GBP: 499, EUR: 599, USD: 999 };

// --- Sale: 30% off storewide through Dec 25, 2026 23:59 UTC ---
// Black Friday slide ends Nov 30, Christmas slide ends Dec 25 (see
// data-sale-end on the carousel slides in index.html). After the cutoff the
// 0.7 factor switches off automatically and full prices return — the same
// cutoff lives in functions/api/_lib.js, so the browser price and the Stripe
// amount always agree. Base prices (usd) are never changed.
const SALE_FACTOR = 0.7;
const SALE_END = new Date('2026-12-25T23:59:59Z');
function saleActive() { return Date.now() <= SALE_END.getTime(); }

const PRODUCTS = [
  { sku: 'lumora-ceiling-round-18w', name: 'Round LED Ceiling Light 18W', cat: 'ceiling', usd: 19.99, cct: ['3000K', '4000K', '6000K'], img: 'images/products/round-ceiling-light.jpg', avail: 'UKIE',
    blurb: 'The everyday ceiling light. Slim round flush-mount disc with an even, glare-free glow.',
    spec: '1,440 lm · AC 85–265V · 25,000 h · aluminium + acrylic' },
  { sku: 'lumora-ceiling-square-24w', name: 'Ultra-Thin Square LED Panel 24W', cat: 'ceiling', usd: 29.99, cct: ['3000K', '4000K', '6000K'], img: 'images/products/square-panel.jpg', avail: 'UKIE',
    blurb: 'Ultra-thin square panel for living rooms, kitchens and bedrooms. Clean edge, soft light.',
    spec: '1,920 lm · AC 85–265V · 25,000 h · ultra-thin 12 mm' },
  { sku: 'lumora-cob-downlight-1', name: 'COB Downlight, single', cat: 'downlight', usd: 16.99, cct: ['3000K', '4000K', '6000K'], img: 'images/products/cob-downlight.jpg', avail: 'UKIE',
    blurb: 'One recessed COB spotlight with a deep baffle — focused light, almost no glare.',
    spec: '8W · GU10 · anti-glare · 36° beam · cut-out 55–68 mm' },
  { sku: 'lumora-cob-downlight-10', name: 'COB Downlight, 10-pack', cat: 'downlight', usd: 59.99, cct: ['3000K', '4000K', '6000K'], img: 'images/products/cob-downlight.jpg', avail: 'UKIE',
    blurb: 'Ten recessed COB spotlights — enough for a whole room or hallway in one box.',
    spec: '8W each · GU10 · anti-glare · 36° beam · cut-out 55–68 mm' },
  { sku: 'lumora-gu10-bulbs-10', name: 'GU10 LED Bulbs, 10-pack', cat: 'bulbs', usd: 9.99, cct: ['3000K', '4000K', '6000K'], img: 'images/products/gu10-bulbs-10.jpg', avail: 'UKIE',
    blurb: 'Ten replacement GU10 bulbs. Swap them into any GU10 fitting in seconds.',
    spec: '5W each · 400 lm · GU10 · 15,000 h' },
  { sku: 'lumora-e27-bulbs-4', name: 'E27 LED Bulbs, 4-pack', cat: 'bulbs', usd: 2.99, cct: ['3000K', '4000K', '6500K'], img: 'images/products/e27-bulbs-4.jpg', avail: 'UKIE',
    blurb: 'Four dimmable E27 bulbs — the everyday screw-in replacement for lamps and ceiling fittings.',
    spec: '10–20W · E27 · AC 220–240V · dimmable' },
  { sku: 'lumora-e27-b22-e14-bulbs-10', name: 'E27 / B22 / E14 LED Bulbs, 10-pack', cat: 'bulbs', usd: 2.99, cct: ['3000K', '4000K', '6500K'], img: 'images/products/e27-b22-e14-bulbs-10.jpg', avail: 'UKIE',
    blurb: 'Ten bulbs in your fitting — E27 screw, B22 bayonet or E14 small screw, one box covers the house.',
    spec: '3–20W · E27 / B22 / E14 · AC 220V · 10 pcs' },
  { sku: 'lumora-corn-bulb', name: 'LED Corn Bulb, wide voltage', cat: 'bulbs', usd: 2.99, cct: ['3000K', '4000K', '6000K'], img: 'images/products/corn-bulb.jpg', avail: 'UKIE',
    blurb: 'A bright corn bulb for high ceilings and open fittings — E26/E27/B22 bases, wide voltage.',
    spec: '12–100W sizes · E26 / E27 / B22 · AC 110–220V' },
  { sku: 'lumora-rgb-strip-5m', name: 'Smart RGB LED Strip 5m', cat: 'strip', usd: 24.99, cct: ['RGB'], img: 'images/products/rgb-strip.jpg', avail: 'UKIE',
    blurb: 'WiFi smart strip with app control — 16 million colours for shelves, desks and TV backs.',
    spec: '5 m · 12V DC · cuttable every 5 cm · app + voice' },
  { sku: 'lumora-t8-tube-2', name: 'T8 LED Tube 120cm, 2-pack', cat: 'tube', usd: 42.99, cct: ['Warm White', 'Cool White'], img: 'images/products/t8-tube.jpg', avail: 'UKIE',
    blurb: 'Two 120 cm G13 LED tubes for garages, kitchens and workshops.',
    spec: '18W each · G13 · 1,700 lm · AC170–265V' },
  { sku: 'lumora-t8-tube-10', name: 'T8 LED Tube 120cm, 10-pack', cat: 'tube', usd: 212.99, cct: ['Warm White', 'Cool White'], img: 'images/products/t8-tube.jpg', avail: 'UKIE',
    blurb: 'Ten 120 cm G13 LED tubes — the bulk pack for a whole house, office or workshop.',
    spec: '18W each · G13 · 1,700 lm · AC170–265V' },
  { sku: 'lumora-sensor-cabinet', name: 'Motion Sensor Cabinet Light, USB', cat: 'sensor', usd: 4.99, cct: ['3000K', '4000K', '6000K'], img: 'images/products/sensor-cabinet-light.jpg', avail: 'ALL',
    blurb: 'Ultra-thin motion-sensor bar for kitchens and wardrobes — lights up the moment you open the door.',
    spec: 'USB rechargeable · 20–50 cm · 3 colour temps · no wiring' },
  { sku: 'lumora-sensor-night', name: 'Motion Sensor Night Light, USB', cat: 'sensor', usd: 3.99, cct: ['Warm', 'White'], img: 'images/products/sensor-night-light.jpg', avail: 'ALL',
    blurb: 'A round magnetic night light that switches on when you walk past — hallways, stairs, nurseries.',
    spec: 'USB rechargeable · PIR motion sensor · magnetic mount' },
  { sku: 'lumora-sensor-pir-strip', name: 'PIR Motion Sensor LED Strip, 5V USB', cat: 'sensor', usd: 3.99, cct: ['Warm', 'White'], img: 'images/products/sensor-pir-strip.jpg', avail: 'ALL',
    blurb: 'A flexible COB strip with a motion-sensor control box — light where you step, dark when you leave.',
    spec: '5V USB · 0.5–5 m · 320 LEDs/m · 3 modes · dimmable' },
  { sku: 'lumora-sensor-bar', name: 'Motion Sensor Bar Light, USB', cat: 'sensor', usd: 14.99, cct: ['3000K', '4000K', '6000K'], img: 'images/products/sensor-bar-light.jpg', avail: 'ALL',
    blurb: 'A long wireless bar light for wardrobes and kitchens — motion sensing, USB rechargeable, no wiring.',
    spec: 'USB rechargeable · motion sensor · 3 colour temps' },
  { sku: 'lumora-sensor-night-typec', name: 'Type-C Motion Night Light, 2-pack', cat: 'sensor', usd: 29.99, cct: ['3000K', '4000K', '6000K'], img: 'images/products/sensor-night-typec.jpg', avail: 'ALL',
    blurb: 'Two slim Type-C rechargeable motion lights with 76 LEDs each — bright, even light for shelves and stairs.',
    spec: 'Type-C rechargeable · 76 LEDs · PIR sensor · 2-pack' },
  { sku: 'lumora-usbc-60w-pd', name: 'USB-C Cable 60W PD, braided', cat: 'cables', usd: 4.99, cct: ['1 m', '2 m', '3 m'], img: 'images/products/usbc-60w-pd.jpg', avail: 'ALL',
    blurb: 'Braided USB-C to USB-C cable with 60W Power Delivery — fast-charges phones, tablets and laptops.',
    spec: '60W PD · USB-C to USB-C · braided · metal case' },
  { sku: 'lumora-usbc-baseus-100w', name: 'Baseus USB-C Cable 100W 5A', cat: 'cables', usd: 6.99, cct: ['1 m', '2 m'], img: 'images/products/usbc-baseus-100w.jpg', avail: 'ALL',
    blurb: 'Baseus 100W 5A USB-C cable — the heavy-duty one for laptops and fast-charging phones.',
    spec: '100W · 5A · USB-C to USB-C · braided' },
  { sku: 'lumora-usbc-braided-24a', name: 'Braided USB-C Cable 2.4A', cat: 'cables', usd: 3.99, cct: ['1 m', '2 m', '3 m'], img: 'images/products/usbc-braided-24a.jpg', avail: 'ALL',
    blurb: 'Colourful braided USB-A to USB-C cable — a tough everyday charger for phones and tablets.',
    spec: '2.4A · USB-A to USB-C · nylon braided' },
  { sku: 'lumora-usbc-rightangle-120w', name: 'Right-Angle USB-C Cable 120W 6A', cat: 'cables', usd: 5.99, cct: ['1 m', '2 m'], img: 'images/products/usbc-rightangle.jpg', avail: 'ALL',
    blurb: 'A 90° right-angle USB-C cable — sits flat while you play or charge, no bent plug.',
    spec: '120W · 6A · 90° right angle · braided' },
  { sku: 'lumora-tuya-plug-16a', name: 'Tuya WiFi Smart Plug UK 16A', cat: 'plug', usd: 14.99, cct: ['Single'], img: 'images/products/tuya-plug-16a.jpg', avail: 'UKIE',
    blurb: 'WiFi smart plug with energy metering — app, voice and timer control, works with Alexa and Google.',
    spec: '16A · WiFi 2.4G · energy meter · Smart Life / Tuya' },
  { sku: 'lumora-tuya-plug-20a', name: 'Tuya Zigbee Smart Plug UK 20A', cat: 'plug', usd: 10.99, cct: ['Single'], img: 'images/products/tuya-plug-20a.jpg', avail: 'UKIE',
    blurb: 'Zigbee smart plug with power monitoring — for heavier loads, needs a Zigbee hub.',
    spec: '20A · Zigbee · power monitor · Smart Life / Tuya' },
  { sku: 'lumora-sonoff-s60-uk', name: 'SONOFF S60 UK Smart Plug 13A', cat: 'plug', usd: 15.99, cct: ['Single'], img: 'images/products/sonoff-s60-uk.jpg', avail: 'UKIE',
    blurb: 'SONOFF S60 WiFi smart plug with power monitoring — eWeLink app, Alexa and Google Home.',
    spec: '13A · WiFi · power monitor · overload protection' },
  { sku: 'lumora-uk-strip-5gang', name: 'UK Extension Lead, 5-gang', cat: 'power', usd: 12.99, cct: ['2 m'], img: 'images/products/uk-strip-5gang.jpg', avail: 'UK',
    blurb: 'Five UK sockets with individual switches and surge protection — one lead for the whole desk.',
    spec: '13A · 5 × Type G · surge protected · 2 m lead · fused plug' },
];

// avail: 'ALL' = UK + IE + US; 'UKIE' = UK + IE only (mains product, no UL/ETL yet);
// 'UK' = UK only (UK-specific mains product, no UL/ETL yet). The checkout API
// enforces the same rule server-side via products.us_ok.
const CAT_ORDER = ['ceiling', 'downlight', 'bulbs', 'strip', 'tube', 'sensor', 'cables', 'plug', 'power'];
const CAT_LABELS = {
  ceiling: 'Ceiling lights', downlight: 'Downlights', bulbs: 'LED bulbs',
  strip: 'LED strips', tube: 'T8 LED tubes', sensor: 'Sensor lights',
  cables: 'Charging cables', plug: 'Smart plugs', power: 'Power strips',
};
// Short headings used in the "All products" jump menu.
const CAT_SHORT = {
  ceiling: 'Ceiling', downlight: 'Downlights', bulbs: 'Bulbs',
  strip: 'LED strips', tube: 'Tubes', sensor: 'Sensor lights',
  cables: 'Charging cables', plug: 'Smart plugs', power: 'Power strips',
};

// "All products" jump menu — built from PRODUCTS (single source of truth),
// grouped under the 9 category headings. Category headings jump to the
// category section; each product jumps to its PDP.
function initAllProductsMenu() {
  const drop = $('#all-products-drop');
  const btn = drop && drop.querySelector('.menu-drop-btn');
  const panel = $('#all-products-panel');
  if (!drop || !btn || !panel) return;
  panel.innerHTML = CAT_ORDER.map(cat => {
    const items = PRODUCTS.filter(p => p.cat === cat);
    if (!items.length) return '';
    return `<div class="drop-group"><a class="drop-cat" href="#cat-${cat}">${CAT_SHORT[cat]}</a>` +
      items.map(p => `<a class="drop-item" href="/product?sku=${p.sku}">${p.name}</a>`).join('') + `</div>`;
  }).join('');
  const setOpen = open => {
    drop.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  btn.addEventListener('click', e => { e.stopPropagation(); setOpen(!drop.classList.contains('open')); });
  drop.addEventListener('mouseenter', () => setOpen(true));
  drop.addEventListener('mouseleave', () => setOpen(false));
  panel.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('click', e => { if (!drop.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { setOpen(false); btn.blur(); } });
}
// Apple-style scroll story per category: one honest line taken from the
// site's own copy, plus a large image reused from the project (hero images
// or the category's real product photo). No new claims, prices or certs.
const CAT_STORY = {
  ceiling: { slogan: 'One light. The whole room.', img: 'images/hero-restaurant.jpg', alt: 'Diners under warm pendant lights in a restaurant' },
  downlight: { slogan: 'Focused light. Almost no glare.', img: 'images/story-downlights.jpg', alt: 'A family living room lit by warm downlights' },
  bulbs: { slogan: 'Swap a bulb. Change the room.', img: 'images/story-bulbs.jpg', alt: 'A woman changing a bulb in a bedroom lamp' },
  strip: { slogan: '16 million colours.', img: 'images/story-strips.jpg', alt: 'One young man wearing gaming headphones at a gaming PC lit by RGB strips' },
  tube: { slogan: 'Bright light for big spaces.', img: 'images/hero-retail.jpg', alt: 'A lighting showroom with customers browsing' },
  sensor: { slogan: 'Light where you step.', img: 'images/story-sensor.jpg', alt: 'A warm hallway lighting up as someone walks in' },
  cables: { slogan: 'Fast charging for every day.', img: 'images/story-cables.jpg', alt: 'A phone and laptop charging at a modern desk' },
  plug: { slogan: 'Your sockets, now smart.', img: 'images/story-plugs.jpg', alt: 'Switching on a lamp from a phone app' },
  power: { slogan: 'One lead. The whole desk.', img: 'images/story-power.jpg', alt: 'A tidy desk with a power strip underneath' },
};

function origPriceCents(usd, currency) {
  const unit = Math.floor(usd * (RATES[currency] ?? 1)) + 0.99;
  return Math.round(unit * 100);
}
// Single place where the sale factor applies — cards, PDP, related items and
// the cart subtotal all go through priceCents, so they can never disagree.
function priceCents(usd, currency) {
  const full = origPriceCents(usd, currency);
  return saleActive() ? Math.round(full * SALE_FACTOR) : full;
}
function money(cents, currency) {
  return (SYMBOLS[currency] || '') + (cents / 100).toFixed(2);
}
// Sale display: sale price + struck-through original + −30% badge.
// After the sale ends this returns the plain full price.
function priceHTML(usd, currency) {
  const sale = priceCents(usd, currency);
  if (!saleActive()) return money(sale, currency);
  return `<span class="sale-badge">−30%</span> <span class="sale-price">${money(sale, currency)}</span> <s class="was-price">${money(origPriceCents(usd, currency), currency)}</s>`;
}
function lineTotalHTML(usd, qty, currency) {
  const sale = priceCents(usd, currency) * qty;
  if (!saleActive()) return money(sale, currency);
  return `${money(sale, currency)} <s class="was-price">${money(origPriceCents(usd, currency) * qty, currency)}</s>`;
}

// --- Region ---
let region = localStorage.getItem('lumora-region') || 'UK';
if (!REGIONS[region]) region = 'UK';
function currency() { return REGIONS[region].currency; }

// --- Cart (localStorage, persistent) ---
let cart = [];
try { cart = JSON.parse(localStorage.getItem('lumora-cart') || '[]'); } catch { cart = []; }
function saveCart() { localStorage.setItem('lumora-cart', JSON.stringify(cart)); }
function cartCount() { return cart.reduce((n, i) => n + i.qty, 0); }
function cartSubtotal() {
  return cart.reduce((sum, i) => {
    const p = PRODUCTS.find(p => p.sku === i.sku);
    return p ? sum + priceCents(p.usd, currency()) * i.qty : sum;
  }, 0);
}
function shippingFor(subtotal) {
  const cur = currency();
  if (subtotal >= FREE_SHIP_THRESHOLD[cur]) return { shipping: 0, free: true };
  return { shipping: FLAT_SHIPPING[cur], free: false };
}

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

function renderRegion() {
  $$('.region button').forEach(b => b.classList.toggle('active', b.dataset.region === region));
  const rn = $('#region-note');
  if (rn) rn.textContent = REGIONS[region].label +
    (region === 'US' ? ' — US launch follows once UL/ETL-listed stock is confirmed.' : ' — free delivery over ' + money(FREE_SHIP_THRESHOLD[currency()], currency()) + '.');
  if ($('#product-grid')) renderProducts();
  if ($('#pdp')) renderPDP();
  renderCart();
}

function isBlocked(p) {
  if (p.avail === 'UK') return region !== 'UK';
  if (p.avail === 'UKIE') return region === 'US';
  return false;
}
function blockedLabel(p) {
  return region === 'US' ? 'US coming soon' : 'UK only';
}
function blockedNote(p) {
  return region === 'US'
    ? 'Not available in the US yet — UL/ETL listing pending.'
    : 'UK only — not available in Ireland yet.';
}

// Scroll-reveal: fade/slide story sections in as they enter the viewport,
// with a subtle settle on the large images (CSS). Re-run after every
// re-render (region switch rebuilds the grid); the old observer is dropped
// first so nodes are never watched twice. No IntersectionObserver (very old
// browsers) = everything visible immediately, never stuck hidden.
let revealObserver = null;
function initReveals() {
  const els = $$('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); return; }
  if (revealObserver) revealObserver.disconnect();
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); revealObserver.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => revealObserver.observe(el));
}

function renderProducts() {
  const grid = $('#product-grid');
  grid.innerHTML = CAT_ORDER.map(cat => {
    const items = PRODUCTS.filter(p => p.cat === cat);
    if (!items.length) return '';
    const story = CAT_STORY[cat];
    return `<section class="story reveal" id="cat-${cat}">
      <p class="eyebrow">${CAT_LABELS[cat]}</p>
      <h3 class="slogan">${story.slogan}</h3>
      <figure class="story-img"><img src="/${story.img}" alt="${story.alt}" loading="lazy"></figure>
      <div class="grid">${items.map(p => {
      const blocked = isBlocked(p);
      return `<article class="card">
      <a class="pdp-link" href="/product?sku=${p.sku}"><div class="art"><img src="/${p.img}" alt="${p.name}" loading="lazy"></div></a>
      <div class="tag">${CAT_LABELS[p.cat]}</div>
      <h3><a class="pdp-link" href="/product?sku=${p.sku}">${p.name}</a></h3>
      <p class="blurb">${p.blurb}</p>
      <div class="spec">${p.spec}</div>
      <div class="price">${priceHTML(p.usd, currency())}</div>
      <div class="variant-row" data-sku="${p.sku}">${p.cct.map((c, i) =>
        `<button data-variant="${c}" class="${i === 0 ? 'active' : ''}">${c}</button>`).join('')}</div>
      <button class="add-btn" data-sku="${p.sku}" ${blocked ? 'disabled' : ''}>${blocked ? blockedLabel(p) : 'Add to basket'}</button>
      ${blocked ? `<div class="us-note">${blockedNote(p)}</div>` : ''}
    </article>`;
    }).join('')}</div></section>`;
  }).join('');
  grid.querySelectorAll('.variant-row button').forEach(b => {
    b.addEventListener('click', () => {
      b.parentElement.querySelectorAll('button').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
    });
  });
  grid.querySelectorAll('.add-btn:not([disabled])').forEach(b => {
    b.addEventListener('click', () => {
      const sku = b.dataset.sku;
      const variant = b.closest('.card').querySelector('.variant-row button.active').dataset.variant;
      addToCart(sku, variant);
    });
  });
  initReveals();
}

// --- Product detail page (product?sku=...) ---
// Renders from the same PRODUCTS array as the grid — one source of truth
// for price, spec, variants and region rules. No second product list.
const EYE_CATS = ['ceiling', 'downlight', 'bulbs', 'strip', 'tube', 'sensor'];
function renderPDP() {
  const host = $('#pdp');
  if (!host) return;
  const sku = new URLSearchParams(location.search).get('sku');
  const p = PRODUCTS.find(x => x.sku === sku);
  if (!p) {
    document.title = 'Product not found — Lumora LED';
    host.innerHTML = `<nav class="crumbs"><a href="/">Home</a> / <a href="/#shop">Shop the range</a></nav>
      <section class="pdp-missing"><h1>We couldn't find that product.</h1>
      <p>It may have been removed, or the link is out of date.</p>
      <a class="cta" href="/#shop">Back to the shop</a></section>`;
    return;
  }
  document.title = p.name + ' — Lumora LED';
  const blocked = isBlocked(p);
  const related = PRODUCTS.filter(x => x.cat === p.cat && x.sku !== p.sku).slice(0, 4);
  const specItems = p.spec.split(' · ').map(s => `<li>${s}</li>`).join('');
  const eyeBox = EYE_CATS.includes(p.cat) ? `<div class="eye-box">
      <h3>Easy on the eyes</h3>
      <p><b>Flicker-free</b> · <b>Low glare</b> · <b>CRI 90+</b> — every light we sell is picked to our eye-comfort standard: flicker-free drivers (Pst LM ≤ 1.0, SVM ≤ 0.4), low glare (UGR &lt; 19 on ceiling lights), CRI 90+ on the main range, IEC 62471 RG0/RG1. <a href="/#eyecare">See Eye &amp; Spectrum →</a></p>
    </div>` : '';
  host.innerHTML = `<nav class="crumbs"><a href="/">Home</a> / <a href="/#shop">Shop the range</a> / <span>${CAT_LABELS[p.cat]}</span></nav>
    <div class="pdp">
      <figure class="pdp-photo"><img src="/${p.img}" alt="${p.name}"></figure>
      <div class="pdp-info">
        <div class="tag">${CAT_LABELS[p.cat]}</div>
        <h1>${p.name}</h1>
        <p class="pdp-blurb">${p.blurb}</p>
        <div class="pdp-price">${priceHTML(p.usd, currency())}</div>
        <div class="variant-row" id="pdp-variants">${p.cct.map((c, i) =>
          `<button data-variant="${c}" class="${i === 0 ? 'active' : ''}">${c}</button>`).join('')}</div>
        <button class="add-btn pdp-add" id="pdp-add" ${blocked ? 'disabled' : ''}>${blocked ? blockedLabel(p) : 'Add to basket'}</button>
        ${blocked ? `<div class="us-note">${blockedNote(p)}</div>` : ''}
        ${eyeBox}
        <div class="pdp-specs"><h3>Specifications</h3><ul>${specItems}</ul></div>
        <div class="pdp-delivery"><h3>Delivery &amp; returns</h3>
          <p>Delivery takes 10–15 days to the UK, Ireland and the US. UK &amp; Ireland: free delivery over £30 / €35, otherwise £4.99 / €5.99. US: free over $75, otherwise $9.99.</p>
          <p>30-day returns on unopened items. If a light arrives faulty or damaged, tell us within 30 days and we replace it or refund you — no return shipping to pay.</p>
        </div>
        <button class="ask-bot" id="pdp-ask-bot" type="button">💡 Ask the Lumora helper</button>
      </div>
    </div>
    ${related.length ? `<section class="pdp-related"><h2>More ${CAT_LABELS[p.cat].toLowerCase()}</h2>
      <div class="grid">${related.map(r => `<article class="card">
        <a class="pdp-link" href="/product?sku=${r.sku}"><div class="art"><img src="/${r.img}" alt="${r.name}" loading="lazy"></div></a>
        <div class="tag">${CAT_LABELS[r.cat]}</div>
        <h3><a class="pdp-link" href="/product?sku=${r.sku}">${r.name}</a></h3>
        <div class="price">${priceHTML(r.usd, currency())}</div>
      </article>`).join('')}</div></section>` : ''}`;
  host.querySelectorAll('#pdp-variants button').forEach(b => {
    b.addEventListener('click', () => {
      host.querySelectorAll('#pdp-variants button').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
    });
  });
  const addBtn = $('#pdp-add');
  if (addBtn && !addBtn.disabled) {
    addBtn.addEventListener('click', () => {
      const variant = host.querySelector('#pdp-variants button.active').dataset.variant;
      addToCart(p.sku, variant);
    });
  }
  const askBtn = $('#pdp-ask-bot');
  if (askBtn) askBtn.addEventListener('click', () => {
    const panel = $('#botPanel');
    panel.classList.add('open');
    botStart();
    const input = $('#botInput');
    if (input) input.focus();
  });
}

function addToCart(sku, variant) {
  const found = cart.find(i => i.sku === sku && i.variant === variant);
  if (found) found.qty = Math.min(99, found.qty + 1);
  else cart.push({ sku, variant, qty: 1 });
  saveCart();
  renderCart();
  showToast('Added to basket');
}

function renderCart() {
  $('#cart-count').textContent = cartCount();
  const body = $('#cart-body');
  const subtotal = cartSubtotal();
  const origSubtotal = cart.reduce((sum, i) => {
    const p = PRODUCTS.find(p => p.sku === i.sku);
    return p ? sum + origPriceCents(p.usd, currency()) * i.qty : sum;
  }, 0);
  const { shipping, free } = shippingFor(subtotal);
  if (!cart.length) {
    body.innerHTML = '<div class="empty-cart">Your basket is empty.</div>';
    $('#cart-totals').innerHTML = '';
    $('#to-checkout').disabled = true;
    return;
  }
  body.innerHTML = cart.map((i, idx) => {
    const p = PRODUCTS.find(p => p.sku === i.sku);
    if (!p) return '';
    return `<div class="cart-item">
      <div class="ci-top"><div><div class="ci-name">${p.name}</div><div class="ci-var">${i.variant}</div></div>
      <div class="ci-price">${lineTotalHTML(p.usd, i.qty, currency())}</div></div>
      <div class="ci-controls">
        <button data-act="dec" data-idx="${idx}">−</button><span>${i.qty}</span><button data-act="inc" data-idx="${idx}">+</button>
        <button class="ci-remove" data-act="rm" data-idx="${idx}">Remove</button>
      </div>
    </div>`;
  }).join('');
  const threshold = FREE_SHIP_THRESHOLD[currency()];
  const remaining = threshold - subtotal;
  const freeMsg = free
    ? '<div class="free-ship">✓ Free delivery unlocked</div>'
    : `<div class="free-ship">Add ${money(remaining, currency())} more for free delivery</div>`;
  $('#cart-totals').innerHTML = `${freeMsg}
    <div class="totals">
      ${saleActive() ? `<div class="row save"><span>You save (30% off)</span><span>−${money(origSubtotal - subtotal, currency())}</span></div>` : ''}
      <div class="row"><span>Subtotal</span><span>${money(subtotal, currency())}</span></div>
      <div class="row"><span>Delivery</span><span>${shipping === 0 ? 'FREE' : money(shipping, currency())}</span></div>
      <div class="row grand"><span>Total</span><span>${money(subtotal + shipping, currency())}</span></div>
    </div>`;
  $('#to-checkout').disabled = false;
  body.querySelectorAll('button[data-act]').forEach(b => {
    b.addEventListener('click', () => {
      const idx = Number(b.dataset.idx);
      const act = b.dataset.act;
      if (act === 'inc') cart[idx].qty = Math.min(99, cart[idx].qty + 1);
      if (act === 'dec') { cart[idx].qty -= 1; if (cart[idx].qty <= 0) cart.splice(idx, 1); }
      if (act === 'rm') cart.splice(idx, 1);
      saveCart();
      renderCart();
    });
  });
}

// --- Hero carousel: auto-rotate ~5s, pause on hover, dots + arrows ---
function initCarousel() {
  const car = $('#hero-carousel');
  if (!car) return;
  // Sale slides expire: drop any slide (and its matching dot) whose
  // data-sale-end has passed, so the dots always match the visible slides.
  // Black Friday ends Nov 30, 2026; Christmas ends Dec 25, 2026 (UTC).
  let slides = [...car.querySelectorAll('.slide')];
  let dots = [...car.querySelectorAll('.dot')];
  const now = Date.now();
  slides.forEach((s, i) => {
    const end = s.dataset.saleEnd;
    if (end && now > new Date(end).getTime()) {
      s.remove();
      if (dots[i]) dots[i].remove();
    }
  });
  slides = [...car.querySelectorAll('.slide')];
  dots = [...car.querySelectorAll('.dot')];
  if (!slides.length) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let idx = 0, timer = null;
  function go(n) {
    idx = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === idx));
    dots.forEach((d, i) => {
      d.classList.toggle('active', i === idx);
      d.setAttribute('aria-selected', String(i === idx));
    });
  }
  function start() {
    stop();
    if (!reduceMotion) timer = setInterval(() => go(idx + 1), 5000);
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  car.querySelector('.prev').addEventListener('click', () => { go(idx - 1); start(); });
  car.querySelector('.next').addEventListener('click', () => { go(idx + 1); start(); });
  dots.forEach((d, i) => d.addEventListener('click', () => { go(i); start(); }));
  car.addEventListener('mouseenter', stop);
  car.addEventListener('mouseleave', start);
  go(0);
  start();
}

let toastTimer = null;
function showToast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

function openDrawer() { $('#drawer').classList.add('open'); $('#backdrop').classList.add('open'); showStep('cart'); }
function closeDrawer() { $('#drawer').classList.remove('open'); $('#backdrop').classList.remove('open'); }
function showStep(step) {
  $('#step-cart').style.display = step === 'cart' ? '' : 'none';
  $('#step-checkout').style.display = step === 'checkout' ? '' : 'none';
}

async function submitCheckout(e) {
  e.preventDefault();
  const errEl = $('#form-error');
  errEl.textContent = '';
  const btn = $('#pay-btn');
  btn.disabled = true;
  btn.textContent = 'Starting secure payment…';
  const country = $('#co-country').value;
  const address = {
    line1: $('#co-line1').value.trim(),
    line2: $('#co-line2').value.trim(),
    city: $('#co-city').value.trim(),
    postcode: $('#co-postcode').value.trim(),
    country,
  };
  const payload = {
    items: cart.map(i => ({ sku: i.sku, qty: i.qty, variant: i.variant })),
    currency: currency(),
    country,
    email: $('#co-email').value.trim(),
    name: $('#co-name').value.trim(),
    address,
  };
  try {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Checkout failed');
    if (data.checkout_url) {
      window.location.href = data.checkout_url;
      return;
    }
    throw new Error(data.error || 'Checkout did not return a payment link');
  } catch (err) {
    errEl.textContent = err.message;
    btn.disabled = false;
    btn.textContent = 'Pay securely';
  }
}

async function lookupOrder(e) {
  e.preventDefault();
  const out = $('#lookup-result');
  out.textContent = 'Looking up…';
  try {
    const res = await fetch('/api/order-status', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ order_no: $('#lk-no').value.trim(), email: $('#lk-email').value.trim() }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Lookup failed');
    const items = (data.items || []).map(i => `${i.name} × ${i.qty}`).join(', ');
    out.textContent = `Order ${data.order_no}: ${data.status.toUpperCase()} — total ${money(data.total_cents, data.currency)}. ${items}`;
  } catch (err) {
    out.textContent = err.message;
  }
}

// --- FAQ bot widget (same pattern as Cuppa Panda's) ---
// Rule-based: fixed approved answers, $0 running cost. Order lookup calls the
// store's existing /api/order-status (order number + email). Refunds/disputes
// route to emailing the store — the bot never promises a refund.
const BOT_FAQS = [
  { keys: ['deliver', 'shipping time', 'how long', 'arrive', 'postage time'], q: 'How long does delivery take?', a: 'Delivery takes 10–15 days to the UK, Ireland and the US. Lights are shipped from our supplier, so please allow the full window.' },
  { keys: ['free delivery', 'free shipping', 'postage cost', 'shipping cost', 'delivery cost'], q: 'How much is delivery?', a: 'UK & Ireland: FREE over £30 / €35, otherwise £4.99 / €5.99. US: FREE over $75, otherwise $9.99.' },
  { keys: ['return', 'refund', 'exchange', 'send back'], q: 'Can I return something?', a: '30-day returns on unopened items. If a light arrives faulty or damaged, tell us within 30 days and we replace it or refund you — no return shipping to pay. Email hello@lumora-led.example and a human will sort it out. (Refunds are handled by a human, not the bot.)' },
  { keys: ['voltage', 'volt', 'plug', 'fitting', 'socket', 'work in'], q: 'Will a UK light work in the US (or the other way round)?', a: 'UK & Ireland run on 230V with a Type G plug; the US runs on 120V with Type A/B. Most of our fixtures are wide-voltage (AC 85–265V), so the electronics cope — but the fitting, plug and certification differ per market. The shop shows you the right version for your region.' },
  { keys: ['eye', 'flicker', 'glare', 'blue light', 'cri', 'spectrum', 'hurt', 'headache', 'strain'], q: 'Is LED light bad for your eyes?', a: 'Not when it is made properly. Our range is flicker-free (Pst LM ≤ 1.0, SVM ≤ 0.4), low-glare (UGR < 19 on ceiling lights), CRI 90+, and IEC 62471 RG0/RG1 rated. Warm white (2700–3000K) keeps evening blue light low.' },
  { keys: ['colour temp', 'color temp', 'kelvin', '2700', '3000', '4000', '6000', 'warm', 'cool', 'daylight', 'which light', 'reading', 'homework', 'bedroom', 'kitchen'], q: 'Which colour temperature should I choose?', a: '2700–3000K warm white for bedrooms and living rooms; 4000K neutral for kitchens, bathrooms, offices and homework; 6000K+ daylight for garages, workshops and task lighting — not bedrooms.' },
  { keys: ['t8', 'tube', 'ballast', 'type a', 'type b', 'rewir'], q: 'T8 tubes — Type A or Type B? What does that mean?', a: 'Type A tubes work with your existing fluorescent ballast (plug-and-play). Type B tubes bypass the ballast and need rewiring by an electrician. Our supplier does not state a Type A/B rating for these tubes — they are mains-voltage G13 tubes (AC170–265V). If your fitting has a ballast or starter, ask an electrician to check whether it needs removing before you install them.' },
  { keys: ['pay', 'payment', 'card', 'checkout'], q: 'How do I pay?', a: 'Pay securely with Stripe checkout (card). You are redirected to Stripe to pay — no card details touch our servers.' },
  { keys: ['us', 'america', 'united states', 'ul', 'etl'], q: 'Can I order from the US?', a: 'We launch in the UK & Ireland first. US sales open once UL/ETL-listed stock is confirmed for each product — the shop says so per product, not per promise.' },
  { keys: ['contact', 'email', 'human', 'help', 'talk to'], q: 'How can I contact you?', a: 'Email us anytime at hello@lumora-led.example — a human reads every message.' },
];
const BOT_HANDOFF = 'I can only answer our common questions. For refunds, address changes, payment issues or anything else, please email hello@lumora-led.example and a human will help you.';
const BOT_STATUS = {
  pending: 'Order received! Your payment is being confirmed — look out for your confirmation email.',
  paid: 'Paid ✅ Thank you! We are preparing your order.',
  fulfilled: 'Packed and ready to go 📦',
  shipped: 'Shipped 🚚 It is on its way to you!',
  delivered: 'Delivered 🎉 Enjoy your new lights!',
  refunded: 'This order has been refunded. Check your email for the details.',
  cancelled: 'This order was cancelled. If that is a surprise, email us and we will sort it out.',
};
const botState = { mode: 'faq', orderNo: '', started: false };
function botAdd(text, who) {
  const box = $('#botMsgs');
  const d = document.createElement('div');
  d.className = 'bmsg ' + who;
  d.textContent = text;
  box.appendChild(d);
  box.scrollTop = box.scrollHeight;
}
function botChips(faqs) {
  const box = $('#botChips');
  box.innerHTML = '';
  const t = document.createElement('button');
  t.type = 'button';
  t.textContent = '📦 Track my order';
  t.addEventListener('click', () => {
    botAdd('Track my order', 'me');
    botState.mode = 'track_no';
    botAdd('Of course! What is your order number? It looks like LM-20261128-1234 and is in your confirmation email. (Type “cancel” to stop.)', 'bot');
  });
  box.appendChild(t);
  faqs.slice(0, 6).forEach(f => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = f.q;
    b.addEventListener('click', () => botAsk(f.q));
    box.appendChild(b);
  });
}
function botStart() {
  if (botState.started) return;
  botState.started = true;
  botAdd('Hi! 💡 I am the Lumora helper. Ask me about delivery, returns, voltage, eye-care — or tap “Track my order” to check an order.', 'bot');
  fetch('/api/faq').then(r => r.json()).then(d => botChips(d.faqs || BOT_FAQS)).catch(() => botChips(BOT_FAQS));
}
function botLocalAnswer(q) {
  const s = q.toLowerCase();
  const hit = BOT_FAQS.find(f => f.keys.some(k => s.indexOf(k) > -1));
  botAdd(hit ? hit.a : BOT_HANDOFF, 'bot');
}
function botTrack(email) {
  fetch('/api/order-status', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ order_no: botState.orderNo, email }),
  })
    .then(r => r.json().then(d => ({ ok: r.ok, d })))
    .then(res => {
      botState.mode = 'faq';
      if (!res.ok) {
        botAdd('Hmm, I could not find an order with that number and email. Please check both and try again — or email hello@lumora-led.example and we will look it up for you.', 'bot');
        return;
      }
      const d = res.d;
      const sym = { GBP: '£', EUR: '€', USD: '$' }[d.currency] || '';
      let when = '';
      try { when = ' (' + new Date(d.created_at).toLocaleDateString() + ')'; } catch (e) {}
      const items = (d.items || []).map(i => `${i.name} × ${i.qty}`).join(', ');
      botAdd('Order ' + d.order_no + when + ' — total ' + sym + (d.total_cents / 100).toFixed(2) + '\n' + (BOT_STATUS[d.status] || ('Status: ' + d.status)) + (items ? '\n' + items : ''), 'bot');
    })
    .catch(() => {
      botState.mode = 'faq';
      botAdd('Order tracking is unavailable right now — please email hello@lumora-led.example with your order number and we will check for you.', 'bot');
    });
}
function botAsk(q) {
  q = (q || '').trim();
  if (!q) return;
  botAdd(q, 'me');
  if (botState.mode === 'track_no') {
    if (q.toLowerCase() === 'cancel') {
      botState.mode = 'faq';
      botAdd('No problem — tracking cancelled. Ask me anything else!', 'bot');
      return;
    }
    botState.orderNo = q.toUpperCase();
    botState.mode = 'track_email';
    botAdd('Thanks! And the email address you used for that order?', 'bot');
    return;
  }
  if (botState.mode === 'track_email') {
    if (q.toLowerCase() === 'cancel') {
      botState.mode = 'faq';
      botAdd('No problem — tracking cancelled. Ask me anything else!', 'bot');
      return;
    }
    botAdd('Let me check…', 'bot');
    botTrack(q);
    return;
  }
  fetch('/api/faq', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ q }),
  })
    .then(r => r.json())
    .then(d => botAdd(d.a || BOT_HANDOFF, 'bot'))
    .catch(() => botLocalAnswer(q));
}

document.addEventListener('DOMContentLoaded', () => {
  renderRegion();
  initAllProductsMenu();
  initCarousel();
  $('#botBtn').addEventListener('click', () => {
    const p = $('#botPanel');
    p.classList.toggle('open');
    if (p.classList.contains('open')) { botStart(); $('#botInput').focus(); }
  });
  $('#botClose').addEventListener('click', () => $('#botPanel').classList.remove('open'));
  $('#botSend').addEventListener('click', () => {
    const i = $('#botInput');
    botAsk(i.value);
    i.value = '';
  });
  $('#botInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') { botAsk(e.target.value); e.target.value = ''; }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') $('#botPanel').classList.remove('open');
  });
  $$('.region button').forEach(b => b.addEventListener('click', () => {
    region = b.dataset.region;
    localStorage.setItem('lumora-region', region);
    renderRegion();
  }));
  $('#cart-btn').addEventListener('click', openDrawer);
  $('#drawer-close').addEventListener('click', closeDrawer);
  $('#backdrop').addEventListener('click', closeDrawer);
  $('#to-checkout').addEventListener('click', () => showStep('checkout'));
  $('#back-to-cart').addEventListener('click', () => showStep('cart'));
  $('#checkout-form').addEventListener('submit', submitCheckout);
  const lookupForm = $('#lookup-form');
  if (lookupForm) lookupForm.addEventListener('submit', lookupOrder);

  // Return from Stripe: show a banner and clear the basket on a paid order.
  const params = new URLSearchParams(location.search);
  const order = params.get('order');
  if (order && params.get('paid') === '1') {
    cart = [];
    saveCart();
    renderCart();
    const banner = $('#banner');
    banner.textContent = `Thank you — order ${order} is being confirmed. A confirmation email is on its way.`;
    banner.classList.add('show');
    history.replaceState(null, '', location.pathname);
  } else if (order && params.get('cancelled') === '1') {
    const banner = $('#banner');
    banner.textContent = `Payment for order ${order} was cancelled — your basket is still saved.`;
    banner.classList.add('show', 'error');
    history.replaceState(null, '', location.pathname);
  }
});
