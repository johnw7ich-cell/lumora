// POST /api/stripe-webhook — Stripe webhook endpoint.
// Registered in the Stripe dashboard as https://<pages-url>/api/stripe-webhook
// for checkout.session.completed + checkout.session.expired.
//
// Trust rules:
// - The Stripe-Signature header is verified against STRIPE_WEBHOOK_SECRET over
//   the RAW body (HMAC-SHA256, WebCrypto — no SDK). Bad/old signature -> 400.
// - Only a verified 'checkout.session.completed' whose amount_total + currency
//   match the stored order may flip it to 'paid'. A browser landing on the
//   success URL proves nothing on its own.
// - Every verified event is recorded in webhook_events first; its
//   (provider, event_id) primary key makes Stripe redeliveries harmless.
// Env vars: STRIPE_WEBHOOK_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
// RESEND_API_KEY (optional): when set, a confirmation email is sent when an
// order flips to paid — one to the customer, one to the admin. Without it the
// payment still stands; the sends are skipped and logged.
import { sb, json } from './_lib.js';

const TOLERANCE_SECONDS = 300; // Stripe's recommended 5-minute replay window
const ADMIN_EMAILS = ['dennussio@gmail.com'];
const SHOP_URL = 'https://lumora-du0.pages.dev';
const FROM_EMAIL = 'Lumora LED <hello@lumora-led.example>'; // TODO: replace with the verified Resend sender once the store email is set

function hexToBytes(hex) {
  if (!/^[0-9a-f]+$/i.test(hex) || hex.length % 2) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}

async function verifySignature(rawBody, header, secret) {
  if (!header) return false;
  let t = null;
  const sigs = [];
  for (const part of header.split(',')) {
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (k === 't') t = v;
    if (k === 'v1') sigs.push(v);
  }
  if (!t || !sigs.length) return false;
  const ts = Number(t);
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > TOLERANCE_SECONDS) return false;
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'],
  );
  const payload = new TextEncoder().encode(`${t}.${rawBody}`);
  for (const sig of sigs) {
    const bytes = hexToBytes(sig);
    if (!bytes) continue;
    try {
      if (await crypto.subtle.verify('HMAC', key, bytes, payload)) return true;
    } catch { /* malformed signature bytes — try the next one */ }
  }
  return false;
}

const SYMBOLS = { GBP: '£', EUR: '€', USD: '$' };
function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function money(cents, currency) {
  return (SYMBOLS[currency] || '') + (Number(cents || 0) / 100).toFixed(2);
}

async function sendEmail(env, to, subject, html) {
  if (!env.RESEND_API_KEY) {
    console.log(`email skipped (${subject}): RESEND_API_KEY not set`);
    return;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: FROM_EMAIL, to, subject, html }),
    });
    if (!res.ok) console.error(`Resend ${res.status} for ${subject}:`, (await res.text().catch(() => '')).slice(0, 300));
  } catch (e) {
    console.error(`Resend request failed for ${subject}:`, e.message);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.STRIPE_WEBHOOK_SECRET) return json({ error: 'Webhook is not configured' }, 500);
  const rawBody = await request.text();
  const verified = await verifySignature(rawBody, request.headers.get('stripe-signature'), env.STRIPE_WEBHOOK_SECRET);
  if (!verified) return json({ error: 'Invalid signature' }, 400);

  let event;
  try { event = JSON.parse(rawBody); } catch { return json({ error: 'Invalid JSON' }, 400); }
  if (!event.id || !event.type) return json({ error: 'Not a Stripe event' }, 400);

  try {
    const rows = await sb(env, 'webhook_events', {
      method: 'POST',
      headers: { Prefer: 'resolution=ignore-duplicates,return=representation' },
      body: JSON.stringify({ provider: 'stripe', event_id: event.id, payload: event }),
    });
    if (!rows || !rows.length) return json({ received: true, duplicate: true });

    try {
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object || {};
        const no = (session.metadata && session.metadata.order_no) || session.client_reference_id;
        if (no) {
          const found = await sb(env, `orders?order_no=eq.${encodeURIComponent(no)}&select=id,order_no,email,customer_name,address,country,status,currency,subtotal_cents,discount_cents,shipping_cents,total_cents,promo_code`);
          const order = found && found[0];
          if (order && order.status !== 'paid') {
            const amountOk = session.amount_total === order.total_cents;
            const currencyOk = String(session.currency || '').toUpperCase() === order.currency;
            const paidOk = !session.payment_status || session.payment_status === 'paid';
            if (amountOk && currencyOk && paidOk) {
              await sb(env, `orders?id=eq.${order.id}`, {
                method: 'PATCH',
                body: JSON.stringify({
                  status: 'paid', payment_provider: 'stripe',
                  payment_ref: session.payment_intent || session.id,
                }),
              });
              const items = await sb(env, `order_items?order_id=eq.${order.id}&select=sku,name,unit_price_cents,qty`).catch(() => []);
              const itemRows = (items || []).map(i =>
                `<tr><td style="padding:6px 0;">${esc(i.name)}${i.qty > 1 ? ` × ${i.qty}` : ''}</td><td style="padding:6px 0;text-align:right;">${money(i.unit_price_cents * i.qty, order.currency)}</td></tr>`).join('');
              const email = String((session.customer_email || (session.customer_details && session.customer_details.email) || order.email || '')).trim().toLowerCase();
              if (email) {
                await sendEmail(env, [email], `Your Lumora LED order ${no} is confirmed`,
                  `<div style="font-family:system-ui,sans-serif;max-width:560px;"><p>Hi there,</p><p>Thank you — your Lumora LED order <b>${esc(no)}</b> is confirmed and paid.</p><table style="width:100%;border-collapse:collapse;">${itemRows}<tr><td style="padding:6px 0;">Delivery</td><td style="padding:6px 0;text-align:right;">${order.shipping_cents === 0 ? 'FREE' : money(order.shipping_cents, order.currency)}</td></tr><tr><td style="padding:10px 0;font-weight:800;">Total</td><td style="padding:10px 0;text-align:right;font-weight:800;">${money(order.total_cents, order.currency)}</td></tr></table><p>Delivery takes 10–15 days. Questions? Just reply to this email.</p><p>— Lumora LED</p></div>`);
              }
              await sendEmail(env, ADMIN_EMAILS, `New paid order ${no} — ${money(order.total_cents, order.currency)}`,
                `<div style="font-family:system-ui,sans-serif;max-width:560px;"><p><b>New paid Lumora LED order ${esc(no)}</b> — ${money(order.total_cents, order.currency)}.</p><p>Customer: ${esc([order.customer_name, order.email].filter(Boolean).join(' — ') || '—')}</p><table style="width:100%;border-collapse:collapse;">${itemRows}<tr><td style="padding:10px 0;font-weight:800;">Total</td><td style="padding:10px 0;text-align:right;font-weight:800;">${money(order.total_cents, order.currency)}</td></tr></table><p><a href="${SHOP_URL}">Open the store</a></p></div>`);
            } else {
              console.error(
                `Stripe webhook: NOT marking ${no} paid — session amount ${session.amount_total} ${session.currency} ` +
                `payment_status=${session.payment_status || 'n/a'} vs order ${order.total_cents} ${order.currency}`,
              );
            }
          }
        }
      }
      // 'checkout.session.expired' (and any other type): recording the event
      // above is the whole job — an expired session leaves the order 'pending'.
    } catch (e) {
      await sb(env, `webhook_events?provider=eq.stripe&event_id=eq.${encodeURIComponent(event.id)}`, { method: 'DELETE' }).catch(() => {});
      throw e;
    }
    return json({ received: true });
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
