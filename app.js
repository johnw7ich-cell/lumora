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

const PRODUCTS = [
  { sku: 'lumora-ceiling-round-18w', name: 'Round LED Ceiling Light 18W', cat: 'ceiling', usd: 19.99, cct: ['3000K', '4000K', '6000K'], icon: 'disc',
    blurb: 'The everyday ceiling light. Slim round flush-mount disc with an even, glare-free glow.',
    spec: '1,440 lm · AC 85–265V · 25,000 h · aluminium + acrylic' },
  { sku: 'lumora-ceiling-square-24w', name: 'Ultra-Thin Square LED Panel 24W', cat: 'ceiling', usd: 29.99, cct: ['3000K', '4000K', '6000K'], icon: 'panel',
    blurb: 'Ultra-thin square panel for living rooms, kitchens and bedrooms. Clean edge, soft light.',
    spec: '1,920 lm · AC 85–265V · 25,000 h · ultra-thin 12 mm' },
  { sku: 'lumora-cob-downlight-1', name: 'COB Downlight, single', cat: 'downlight', usd: 16.99, cct: ['3000K', '4000K', '6000K'], icon: 'down',
    blurb: 'One recessed COB spotlight with a deep baffle — focused light, almost no glare.',
    spec: '8W · GU10 · anti-glare · 36° beam · cut-out 55–68 mm' },
  { sku: 'lumora-cob-downlight-10', name: 'COB Downlight, 10-pack', cat: 'downlight', usd: 59.99, cct: ['3000K', '4000K', '6000K'], icon: 'down',
    blurb: 'Ten recessed COB spotlights — enough for a whole room or hallway in one box.',
    spec: '8W each · GU10 · anti-glare · 36° beam · cut-out 55–68 mm' },
  { sku: 'lumora-gu10-bulbs-10', name: 'GU10 LED Bulbs, 10-pack', cat: 'bulbs', usd: 9.99, cct: ['3000K', '4000K', '6000K'], icon: 'bulb',
    blurb: 'Ten replacement GU10 bulbs. Swap them into any GU10 fitting in seconds.',
    spec: '5W each · 400 lm · GU10 · 15,000 h' },
  { sku: 'lumora-rgb-strip-5m', name: 'Smart RGB LED Strip 5m', cat: 'strip', usd: 24.99, cct: ['RGB'], icon: 'strip',
    blurb: 'WiFi smart strip with app control — 16 million colours for shelves, desks and TV backs.',
    spec: '5 m · 12V DC · cuttable every 5 cm · app + voice' },
  { sku: 'lumora-t8-tube-2', name: 'T8 LED Tube 120cm, 2-pack', cat: 'tube', usd: 19.99, cct: ['4000K', '5000K', '6500K'], icon: 'tube',
    blurb: 'Two 120 cm LED tubes for garages, kitchens and workshops. Check your ballast type first.',
    spec: '18W each · G13 · Type A/B — see FAQ · 2,200 lm' },
  { sku: 'lumora-t8-tube-10', name: 'T8 LED Tube 120cm, 10-pack', cat: 'tube', usd: 59.99, cct: ['4000K', '5000K', '6500K'], icon: 'tube',
    blurb: 'Ten 120 cm LED tubes — the bulk pack for a whole house, office or workshop.',
    spec: '18W each · G13 · Type A/B — see FAQ · 2,200 lm' },
];

const ICONS = {
  disc: '<svg viewBox="0 0 120 120" fill="none" stroke="#b45309" stroke-width="3"><ellipse cx="60" cy="60" rx="46" ry="46" fill="#fde68a" stroke="#f59e0b"/><ellipse cx="60" cy="60" rx="30" ry="30" fill="#fff7e6"/><circle cx="60" cy="60" r="10" fill="#f59e0b"/></svg>',
  panel: '<svg viewBox="0 0 120 120" fill="none" stroke="#b45309" stroke-width="3"><rect x="18" y="26" width="84" height="68" rx="8" fill="#fde68a" stroke="#f59e0b"/><rect x="30" y="38" width="60" height="44" rx="4" fill="#fff7e6"/><line x1="60" y1="94" x2="60" y2="104" stroke="#f59e0b"/></svg>',
  down: '<svg viewBox="0 0 120 120" fill="none" stroke="#b45309" stroke-width="3"><circle cx="60" cy="52" r="34" fill="#fde68a" stroke="#f59e0b"/><circle cx="60" cy="52" r="16" fill="#fff7e6"/><path d="M40 84 L80 84 M48 96 L72 96" stroke="#f59e0b"/></svg>',
  bulb: '<svg viewBox="0 0 120 120" fill="none" stroke="#b45309" stroke-width="3"><path d="M60 14 a28 28 0 0 1 14 52 c-3 3-5 6-5 10 h-18 c0-4-2-7-5-10 A28 28 0 0 1 60 14z" fill="#fde68a" stroke="#f59e0b"/><path d="M52 82 h16 M54 92 h12 M56 102 h8" stroke="#f59e0b"/></svg>',
  strip: '<svg viewBox="0 0 120 120" fill="none" stroke="#b45309" stroke-width="3"><path d="M16 78 C34 40 52 96 70 58 C82 34 96 44 104 30" stroke="#f59e0b" stroke-linecap="round"/><circle cx="16" cy="78" r="5" fill="#ef4444"/><circle cx="52" cy="86" r="5" fill="#22c55e"/><circle cx="88" cy="40" r="5" fill="#3b82f6"/></svg>',
  tube: '<svg viewBox="0 0 120 120" fill="none" stroke="#b45309" stroke-width="3"><rect x="14" y="50" width="92" height="20" rx="10" fill="#fde68a" stroke="#f59e0b"/><rect x="22" y="56" width="76" height="8" rx="4" fill="#fff7e6"/><path d="M14 60 h-4 M110 60 h-4" stroke="#f59e0b"/></svg>',
};

function priceCents(usd, currency) {
  const unit = Math.floor(usd * (RATES[currency] ?? 1)) + 0.99;
  return Math.round(unit * 100);
}
function money(cents, currency) {
  return (SYMBOLS[currency] || '') + (cents / 100).toFixed(2);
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
  $('#region-note').textContent = REGIONS[region].label +
    (region === 'US' ? ' — US launch follows once UL/ETL-listed stock is confirmed.' : ' — free delivery over ' + money(FREE_SHIP_THRESHOLD[currency()], currency()) + '.');
  renderProducts();
  renderCart();
}

function renderProducts() {
  const grid = $('#product-grid');
  grid.innerHTML = PRODUCTS.map(p => {
    const usBlocked = region === 'US'; // no product has verified UL/ETL yet
    return `<article class="card">
      <div class="art">${ICONS[p.icon]}</div>
      <div class="tag">${p.cat}</div>
      <h3>${p.name}</h3>
      <p class="blurb">${p.blurb}</p>
      <div class="spec">${p.spec}</div>
      <div class="price">${money(priceCents(p.usd, currency()), currency())}</div>
      <div class="variant-row" data-sku="${p.sku}">${p.cct.map((c, i) =>
        `<button data-variant="${c}" class="${i === 0 ? 'active' : ''}">${c}</button>`).join('')}</div>
      <button class="add-btn" data-sku="${p.sku}" ${usBlocked ? 'disabled' : ''}>${usBlocked ? 'US coming soon' : 'Add to basket'}</button>
      ${usBlocked ? '<div class="us-note">Not available in the US yet — UL/ETL listing pending.</div>' : ''}
    </article>`;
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
      <div class="ci-price">${money(priceCents(p.usd, currency()) * i.qty, currency())}</div></div>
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
  const slides = [...car.querySelectorAll('.slide')];
  const dots = [...car.querySelectorAll('.dot')];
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

document.addEventListener('DOMContentLoaded', () => {
  renderRegion();
  initCarousel();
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
  $('#lookup-form').addEventListener('submit', lookupOrder);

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
