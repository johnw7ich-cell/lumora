// POST /api/checkout — Lumora LED checkout (Stripe hosted Checkout).
// Body: { items: [{sku, qty, variant?}], currency, country, email, name, address }
// - Prices are re-read from Supabase and recomputed server-side (never trust the browser).
// - Variants (colour temperature) are validated against the allowlist in _lib.js.
// - US orders are refused at product level: a product may only be sold in the
//   US when its products.us_ok flag is true (verified UL/ETL listing). At
//   launch all 8 are false, so US checkout returns a clear error.
// - FAIL CLOSED: if Supabase is not configured OR STRIPE_SECRET_KEY is not
//   set, this returns a 503 error. It NEVER creates a fake success and NEVER
//   falls back to an email-only order. The shop is not sellable until both
//   are configured; the error message says so.
// - Creates a 'pending' order, then a Stripe Checkout Session from the
//   server-recomputed lines, and returns payment_mode 'stripe' + checkout_url.
//   The signed webhook (stripe-webhook.js) is what flips the order to 'paid'
//   — never this response.
import { sb, json, unitCents, origUnitCents, validVariant, validEmail, shippingFor, orderNo } from './_lib.js';

const SHOP_URL = 'https://lumora-du0.pages.dev';

async function stripePost(env, path, params) {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      'content-type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(`Stripe ${res.status}: ${(data.error && data.error.message) || 'request failed'}`);
    throw err;
  }
  return data;
}

function createStripeSession(env, { no, email, currency, lines, shipping }) {
  const cur = currency.toLowerCase();
  const params = new URLSearchParams();
  params.set('mode', 'payment');
  params.set('customer_email', email);
  params.set('client_reference_id', no);
  params.set('metadata[order_no]', no);
  params.set('payment_intent_data[metadata][order_no]', no);
  params.set('success_url', `${SHOP_URL}/?order=${no}&paid=1`);
  params.set('cancel_url', `${SHOP_URL}/?order=${no}&cancelled=1`);
  lines.forEach((l, i) => {
    params.set(`line_items[${i}][quantity]`, String(l.qty));
    params.set(`line_items[${i}][price_data][currency]`, cur);
    params.set(`line_items[${i}][price_data][unit_amount]`, String(l.unit_price_cents));
    params.set(`line_items[${i}][price_data][product_data][name]`, l.name);
  });
  if (shipping !== null && shipping !== undefined) {
    params.set('shipping_options[0][shipping_rate_data][type]', 'fixed_amount');
    params.set('shipping_options[0][shipping_rate_data][display_name]', shipping === 0 ? 'Free delivery' : 'Delivery');
    params.set('shipping_options[0][shipping_rate_data][fixed_amount][amount]', String(shipping));
    params.set('shipping_options[0][shipping_rate_data][fixed_amount][currency]', cur);
  }
  return stripePost(env, 'checkout/sessions', params);
}

export async function onRequestPost({ request, env }) {
  // Fail closed: no Supabase, no Stripe key -> clear error, never a fake order.
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return json({ error: 'Checkout is not configured yet (store database missing). Please try again later.' }, 503);
  }
  if (!env.STRIPE_SECRET_KEY) {
    return json({ error: 'Checkout is not configured yet (payments missing). Please try again later.' }, 503);
  }

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }

  const items = Array.isArray(body.items) ? body.items.filter(i => i && i.sku && i.qty > 0) : [];
  if (!items.length) return json({ error: 'Cart is empty' }, 400);
  const currency = ['GBP', 'EUR', 'USD'].includes(body.currency) ? body.currency : 'GBP';
  const country = String(body.country || '').trim();
  const email = String(body.email || '').trim();
  if (!validEmail(email)) return json({ error: 'A valid email is required' }, 400);

  try {
    const skus = [...new Set(items.map(i => i.sku))];
    const products = await sb(env, `products?sku=in.(${skus.join(',')})&active=eq.true&select=sku,name,category,usd_base,us_ok`);
    const bySku = Object.fromEntries(products.map(p => [p.sku, p]));

    const isUS = ['united states', 'usa', 'us', 'america'].includes(country.toLowerCase());
    let subtotal = 0;
    let discount = 0;
    const lines = [];
    for (const i of items) {
      const p = bySku[i.sku];
      if (!p) return json({ error: `Unknown or unavailable product: ${i.sku}` }, 400);
      if (isUS && !p.us_ok) {
        return json({ error: `Sorry — ${p.name} is not available in the US yet (UL/ETL listing pending).` }, 400);
      }
      const variant = i.variant ? String(i.variant).trim() : null;
      if (variant && !validVariant(p.category, variant)) {
        return json({ error: `Invalid option for ${p.name}: ${variant}` }, 400);
      }
      const qty = Math.min(99, Math.floor(i.qty));
      // Sale: unitCents applies the same 0.7 factor (through Dec 25, 2026
      // 23:59 UTC) as the storefront, so the Stripe amount matches the
      // displayed sale price exactly. discount_cents records the saving.
      const origUnit = origUnitCents(Number(p.usd_base), currency);
      const unit = unitCents(Number(p.usd_base), currency);
      subtotal += unit * qty;
      discount += (origUnit - unit) * qty;
      lines.push({ sku: p.sku, name: variant ? `${p.name} — ${variant}` : p.name, unit_price_cents: unit, qty });
    }

    const { shipping, freeShip, threshold } = shippingFor(country, currency, subtotal);
    const total = subtotal + shipping;

    const no = orderNo();
    const [order] = await sb(env, 'orders', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        order_no: no, email, customer_name: body.name || null,
        address: body.address || null, country, currency,
        subtotal_cents: subtotal, discount_cents: discount,
        shipping_cents: shipping, total_cents: total,
        promo_code: null, status: 'pending', payment_provider: null,
      }),
    });
    await sb(env, 'order_items', {
      method: 'POST',
      body: JSON.stringify(lines.map(l => ({ ...l, order_id: order.id }))),
    });

    try {
      const session = await createStripeSession(env, { no, email, currency, lines, shipping });
      await sb(env, `orders?id=eq.${order.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ payment_provider: 'stripe', payment_ref: session.id }),
      });
      return json({
        order_no: no, currency, subtotal_cents: subtotal, discount_cents: discount,
        shipping_cents: shipping, free_shipping: freeShip, free_ship_threshold_cents: threshold,
        total_cents: total, status: 'pending', payment_mode: 'stripe',
        checkout_url: session.url, note: 'Redirecting you to secure payment…',
      });
    } catch (e) {
      console.error('Stripe session failed for order', no, e.message);
      return json({ error: 'Payment could not be started. Your order was saved as ' + no + ' — please try again or contact us.' }, 502);
    }
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
