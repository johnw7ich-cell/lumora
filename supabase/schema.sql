-- Lumora LED — Supabase schema
-- Run this in the Supabase SQL Editor for the "lumora" project, then run seed.sql.
--
-- Design notes (learned from Cuppa/MUSEBAG — those tables shipped WITHOUT RLS):
--  * RLS is ON for every table FROM DAY ONE, in this same file.
--  * Prices live here (usd_base). The website NEVER sets prices; the checkout
--    function re-reads them server-side and applies the charm-pricing rule:
--    display price = floor(usd_base * rate) + 0.99  (GBP 0.75 / EUR 0.86 / USD 1)
--  * Card data never touches this database — payments stay on Stripe's hosted
--    checkout page. Orders only record provider + reference.
--  * The public (anon) key can only read active products. Everything else is
--    service-role only (used by the Cloudflare functions), so order data is
--    never exposed to browsers.
--  * us_ok flags whether a product may be sold in the US. At launch NONE of
--    the 8 products has verified UL/ETL listing, so all are us_ok = false and
--    the storefront disables US add-to-cart until UL-listed stock is sourced.
--    Flip a row to true only after the listing's UL/ETL file is verified.

create table if not exists public.products (
  sku           text primary key,
  name          text not null,
  category      text not null default 'lighting',
  usd_base      numeric(10,2) not null check (usd_base >= 0),
  image         text,
  meta          text,
  us_ok         boolean not null default false,
  stock         integer,               -- null = not tracked yet
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);

create table if not exists public.orders (
  id              uuid primary key default gen_random_uuid(),
  order_no        text not null unique,          -- e.g. LM-20261128-4831
  email           text not null,
  customer_name   text,
  address         jsonb,                          -- delivery address as given at checkout
  country         text,
  currency        text not null default 'GBP',
  subtotal_cents  integer not null,
  discount_cents  integer not null default 0,
  shipping_cents  integer,                        -- null = confirmed by email
  total_cents     integer not null,
  promo_code      text,
  status          text not null default 'pending'
                  check (status in ('pending','paid','fulfilled','shipped','delivered','refunded','cancelled')),
  payment_provider text,                          -- 'stripe' once a session is created
  payment_ref      text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table if not exists public.order_items (
  id              bigint generated always as identity primary key,
  order_id        uuid not null references public.orders(id) on delete cascade,
  sku             text not null,
  name            text not null,                  -- snapshot at time of order (incl. variant, e.g. "4000K")
  unit_price_cents integer not null,
  qty             integer not null check (qty > 0)
);
create index if not exists lumora_order_items_order_id_idx on public.order_items(order_id);

create table if not exists public.webhook_events (
  provider    text not null,
  event_id    text not null,
  payload     jsonb not null,
  received_at timestamptz not null default now(),
  primary key (provider, event_id)                -- idempotency: duplicate webhooks are ignored
);

-- Row Level Security — ON for every table, from day one.
alter table public.products       enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.webhook_events enable row level security;

drop policy if exists "products are public" on public.products;
create policy "products are public" on public.products
  for select using (active = true);
-- No other policies: anon/authenticated keys get nothing else.
-- The Cloudflare functions use the service-role key, which bypasses RLS.
