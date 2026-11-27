// Shared helpers for Lumora LED API functions (Cloudflare Pages Functions).
// Env vars required (set in Cloudflare Pages project settings, never in code):
//   SUPABASE_URL               e.g. https://xxxx.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY  service-role key (server only; bypasses RLS)
//   STRIPE_SECRET_KEY          live Stripe secret key (checkout fails closed without it)
//   STRIPE_WEBHOOK_SECRET      webhook signing secret (webhook fails closed without it)
//   RESEND_API_KEY             optional: order confirmation emails

export const RATES = { GBP: 0.75, EUR: 0.86, USD: 1 };
export const SYMBOLS = { GBP: '£', EUR: '€', USD: '$' };

// --- Delivery policy (DRAFT — Joh to confirm) ---
// UK & Ireland: FREE over £30 / €35, otherwise £4.99 / €5.99.
// US: FREE over $75, otherwise $9.99. Everywhere else: $9.99 flat.
// Delivery 10-15 days (dropshipped from supplier). US checkout is blocked at
// product level until UL/ETL-listed stock is verified (see products.us_ok).
export const FREE_SHIP_THRESHOLD = { GBP: 3000, EUR: 3500, USD: 7500 };
export const FLAT_SHIPPING = { GBP: 499, EUR: 599, USD: 999 };

export function shippingFor(country, currency, subtotalCents) {
  const cur = ['GBP', 'EUR', 'USD'].includes(currency) ? currency : 'GBP';
  const threshold = FREE_SHIP_THRESHOLD[cur];
  if (subtotalCents >= threshold) return { shipping: 0, freeShip: true, threshold };
  return { shipping: FLAT_SHIPPING[cur], freeShip: false, threshold };
}

// Colour-temperature variants, per product family. The checkout validates the
// variant against this list; anything else is rejected.
export const CCT_OPTIONS = {
  ceiling: ['3000K', '4000K', '6000K'],
  downlight: ['3000K', '4000K', '6000K'],
  bulbs: ['3000K', '4000K', '6000K'],
  tube: ['4000K', '5000K', '6500K'],
  strip: ['RGB'],
};
export function validVariant(category, variant) {
  const opts = CCT_OPTIONS[category];
  if (!opts) return false;
  return opts.includes(String(variant || '').trim());
}

// --- Sale: 30% off storewide through Dec 25, 2026 23:59 UTC ---
// Same cutoff as the storefront (app.js SALE_END). After it, unitCents
// returns the full price automatically. Base prices (usd_base in Supabase)
// are never changed.
export const SALE_FACTOR = 0.7;
export const SALE_END = new Date('2026-12-25T23:59:59Z');
export function saleActive() { return Date.now() <= SALE_END.getTime(); }

// Shop charm-pricing rule, applied server-side so browser prices are never trusted.
export function origUnitCents(usdBase, currency) {
  const rate = RATES[currency] ?? 1;
  const unit = Math.floor(usdBase * rate) + 0.99;
  return Math.round(unit * 100);
}
export function unitCents(usdBase, currency) {
  const full = origUnitCents(usdBase, currency);
  return saleActive() ? Math.round(full * SALE_FACTOR) : full;
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

export async function sb(env, path, options = {}) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Supabase is not configured (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing)');
  }
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      'content-type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Supabase ${res.status}: ${body.slice(0, 300)}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e || '').trim());

export function orderNo() {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `LM-${ymd}-${rand}`;
}
