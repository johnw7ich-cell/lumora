// POST /api/order-status — look up an order by order number + email.
// Body: { order_no, email }. Returns status + totals only; no address/payment
// details beyond what the buyer already knows. Requires Supabase config.
import { sb, json, validEmail } from './_lib.js';

export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }
  const no = String(body.order_no || '').trim().toUpperCase();
  const email = String(body.email || '').trim().toLowerCase();
  if (!no || !validEmail(email)) return json({ error: 'Order number and email are required' }, 400);
  try {
    const found = await sb(env, `orders?order_no=eq.${encodeURIComponent(no)}&email=eq.${encodeURIComponent(email)}&select=order_no,status,currency,subtotal_cents,shipping_cents,total_cents,created_at`);
    if (!found.length) return json({ error: 'No order found for that number and email' }, 404);
    const o = found[0];
    const items = await sb(env, `order_items?order_id=eq.${o.id}&select=name,qty,unit_price_cents`).catch(() => []);
    return json({ order_no: o.order_no, status: o.status, currency: o.currency, subtotal_cents: o.subtotal_cents, shipping_cents: o.shipping_cents, total_cents: o.total_cents, created_at: o.created_at, items: items || [] });
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
