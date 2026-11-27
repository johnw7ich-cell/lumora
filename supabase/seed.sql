-- Lumora LED — seed products (DRAFT PRICES — Joh must confirm final prices)
-- usd_base is the USD base price; the site displays floor(usd_base * rate) + 0.99
-- in GBP (0.75) / EUR (0.86) / USD (1.00). So usd_base 19.99 displays as
-- $19.99 / £14.99 / €17.99.
--
-- Draft logic: AliExpress sourcing cost x ~2.5-3 markup, rounded to .99.
--   Round ceiling 18W: cost $7.28  -> 19.99
--   Square panel 24W:  cost $12.57-18.57 -> 29.99
--   COB downlight 1pc: cost ~$7.80 -> 16.99
--   COB downlight 10pk: cost $34.99-49.46 -> 59.99
--   GU10 bulbs 10pk:  cost $2.71  -> 9.99
--   RGB strip 5m:     cost ~$8-15 (not in research — verify) -> 24.99
--   T8 tube 2pk:      cost ~$2-7 each -> 19.99
--   T8 tube 10pk:     cost ~$2-7 each -> 59.99
-- us_ok = false for all 8 at launch: no verified UL/ETL listing for any SKU.
-- Flip to true per SKU only after the UL/ETL file is verified.

insert into public.products (sku, name, category, usd_base, us_ok, meta) values
  ('lumora-ceiling-round-18w',  'Round LED Ceiling Light 18W',        'ceiling',  19.99, false, '3000/4000/6000K · AC 85-265V · 1440 lm · 25,000 h'),
  ('lumora-ceiling-square-24w', 'Ultra-Thin Square LED Panel 24W',    'ceiling',  29.99, false, '3000/4000/6000K · AC 85-265V · 1920 lm · 25,000 h'),
  ('lumora-cob-downlight-1',    'COB Downlight, single',              'downlight', 16.99, false, '3000/4000/6000K · GU10 · anti-glare · 8W'),
  ('lumora-cob-downlight-10',   'COB Downlight, 10-pack',             'downlight', 59.99, false, '3000/4000/6000K · GU10 · anti-glare · 8W each'),
  ('lumora-gu10-bulbs-10',      'GU10 LED Bulbs, 10-pack',            'bulbs',     9.99, false, '3000/4000/6000K · 5W · 400 lm each'),
  ('lumora-rgb-strip-5m',       'Smart RGB LED Strip 5m',             'strip',    24.99, false, 'WiFi + app · 16M colours · 12V DC · cuttable'),
  ('lumora-t8-tube-2',          'T8 LED Tube 120cm, 2-pack',          'tube',     19.99, false, '4000/5000/6500K · 18W · G13 · Type A/B — check ballast'),
  ('lumora-t8-tube-10',         'T8 LED Tube 120cm, 10-pack',         'tube',     59.99, false, '4000/5000/6500K · 18W · G13 · Type A/B — check ballast')
on conflict (sku) do update set
  name = excluded.name, category = excluded.category,
  usd_base = excluded.usd_base, us_ok = excluded.us_ok, meta = excluded.meta;
