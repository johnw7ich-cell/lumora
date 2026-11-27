// GET  /api/faq        → the approved FAQ list (used by the website bot widget)
// POST /api/faq { q }  → keyword-matched approved answer, or a human-handoff reply.
// Rule-based on purpose: fixed approved answers, $0 running cost, no invented policies.
// Answers match the policies published on the site (delivery 10–15 days,
// UK/IE free over £30/€35 else £4.99/€5.99; US free over $75 else $9.99;
// 30-day returns on unopened items; US sales wait for UL/ETL-listed stock).
// Refunds are handled by a human — the bot never promises one.
import { json } from './_lib.js';

const STORE_EMAIL = 'hello@lumora-led.example'; // placeholder until Joh sets the real mailbox

const FAQS = [
  { id: 'delivery-time', keys: ['deliver', 'shipping time', 'how long', 'arrive', 'postage time'],
    q: 'How long does delivery take?',
    a: 'Delivery takes 10–15 days to the UK, Ireland and the US. Lights are shipped from our supplier, so please allow the full window.' },
  { id: 'delivery-cost', keys: ['free delivery', 'free shipping', 'postage cost', 'shipping cost', 'delivery cost'],
    q: 'How much is delivery?',
    a: 'UK & Ireland: FREE over £30 / €35, otherwise £4.99 / €5.99. US: FREE over $75, otherwise $9.99.' },
  { id: 'returns', keys: ['return', 'refund', 'exchange', 'send back'],
    q: 'Can I return something?',
    a: '30-day returns on unopened items. If a light arrives faulty or damaged, tell us within 30 days and we replace it or refund you — no return shipping to pay. Email hello@lumora-led.example and a human will sort it out. (Refunds are handled by a human, not the bot.)' },
  { id: 'voltage-plug', keys: ['voltage', 'volt', 'plug', 'fitting', 'socket', 'uk light in us', 'us light in uk', 'work in'],
    q: 'Will a UK light work in the US (or the other way round)?',
    a: 'UK & Ireland run on 230V with a Type G plug; the US runs on 120V with Type A/B. Most of our fixtures are wide-voltage (AC 85–265V), so the electronics cope — but the fitting, plug and certification differ per market. The shop shows you the right version for your region.' },
  { id: 'us-launch', keys: ['us', 'america', 'united states', 'ul', 'etl'],
    q: 'Can I order from the US?',
    a: 'We launch in the UK & Ireland first. US sales open once UL/ETL-listed stock is confirmed for each product — the shop says so per product, not per promise.' },
  { id: 'eye-care', keys: ['eye', 'flicker', 'glare', 'blue light', 'cri', 'spectrum', 'hurt', 'headache', 'strain'],
    q: 'Is LED light bad for your eyes?',
    a: 'Not when it is made properly. Our range is flicker-free (Pst LM ≤ 1.0, SVM ≤ 0.4), low-glare (UGR < 19 on ceiling lights), CRI 90+, and IEC 62471 RG0/RG1 rated. Warm white (2700–3000K) keeps evening blue light low.' },
  { id: 'colour-temp', keys: ['colour temp', 'color temp', 'kelvin', '2700', '3000', '4000', '6000', 'warm', 'cool', 'daylight', 'which light', 'reading', 'homework', 'bedroom', 'kitchen'],
    q: 'Which colour temperature should I choose?',
    a: '2700–3000K warm white for bedrooms and living rooms; 4000K neutral for kitchens, bathrooms, offices and homework; 6000K+ daylight for garages, workshops and task lighting — not bedrooms.' },
  { id: 't8-types', keys: ['t8', 'tube', 'ballast', 'type a', 'type b', 'rewir'],
    q: 'T8 tubes — Type A or Type B? What does that mean?',
    a: 'Type A tubes work with your existing fluorescent ballast (plug-and-play). Type B tubes bypass the ballast and need rewiring by an electrician. Our supplier does not state a Type A/B rating for these tubes — they are mains-voltage G13 tubes (AC170–265V). If your fitting has a ballast or starter, ask an electrician to check whether it needs removing before you install them.' },
  { id: 'payment', keys: ['pay', 'payment', 'card', 'checkout'],
    q: 'How do I pay?',
    a: 'Pay securely with Stripe checkout (card). You are redirected to Stripe to pay — no card details touch our servers.' },
  { id: 'contact', keys: ['contact', 'email', 'human', 'help', 'talk to'],
    q: 'How can I contact you?',
    a: 'Email us anytime at hello@lumora-led.example — a human reads every message.' },
];

const HANDOFF = {
  matched: false,
  a: 'I can only answer our common questions. For refunds, address changes, payment issues or anything else, please email ' + STORE_EMAIL + ' and a human will help you.',
};

export async function onRequestGet() {
  return json({ faqs: FAQS.map(({ id, q, a }) => ({ id, q, a })) });
}

export async function onRequestPost({ request }) {
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }
  const q = String(body.q || '').toLowerCase();
  const hit = FAQS.find(f => f.keys.some(k => q.includes(k)));
  if (!hit) return json(HANDOFF);
  return json({ matched: true, id: hit.id, q: hit.q, a: hit.a });
}
