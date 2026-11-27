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
--   T8 tube 2pk:      cost $7.74 each (Stareyes 60pc lot $464.46) -> 42.99
--   T8 tube 10pk:     cost $7.74 each (same lot) -> 180.99 (bulk: ~15% off the 212.99 draft, $18.10/pc vs $21.50/pc on the 2-pack)
-- us_ok = false for all 8 launch products: no verified UL/ETL listing for any SKU.
-- Flip to true per SKU only after the UL/ETL file is verified.
-- NOTE: the image column points at the repo-hosted real product photo
-- (images/products/*.jpg, downloaded from the verified AliExpress listing).

insert into public.products (sku, name, category, usd_base, us_ok, meta, image) values
  ('lumora-ceiling-round-18w',  'Round LED Ceiling Light 18W',        'ceiling',  19.99, false, '3000/4000/6000K · AC 85-265V · 1440 lm · 25,000 h', 'images/products/round-ceiling-light.jpg'),
  ('lumora-ceiling-square-24w', 'Ultra-Thin Square LED Panel 24W',    'ceiling',  29.99, false, '3000/4000/6000K · AC 85-265V · 1920 lm · 25,000 h', 'images/products/square-panel.jpg'),
  ('lumora-cob-downlight-1',    'COB Downlight, single',              'downlight', 16.99, false, '3000/4000/6000K · GU10 · anti-glare · 8W', 'images/products/cob-downlight.jpg'),
  ('lumora-cob-downlight-10',   'COB Downlight, 10-pack',             'downlight', 59.99, false, '3000/4000/6000K · GU10 · anti-glare · 8W each', 'images/products/cob-downlight.jpg'),
  ('lumora-gu10-bulbs-10',      'GU10 LED Bulbs, 10-pack',            'bulbs',     9.99, false, '3000/4000/6000K · 5W · 400 lm each', 'images/products/gu10-bulbs-10.jpg'),
  ('lumora-rgb-strip-5m',       'Smart RGB LED Strip 5m',             'strip',    24.99, false, 'WiFi + app · 16M colours · 12V DC · cuttable', 'images/products/rgb-strip.jpg'),
  ('lumora-t8-tube-2',          'T8 LED Tube 120cm, 2-pack',          'tube',     42.99, false, 'Warm White / Cool White · 18W · G13 · 1,700 lm · AC170–265V', 'images/products/t8-tube.jpg'),
  ('lumora-t8-tube-10',         'T8 LED Tube 120cm, 10-pack',         'tube',     180.99, false, 'Warm White / Cool White · 18W · G13 · 1,700 lm · AC170–265V', 'images/products/t8-tube.jpg')
on conflict (sku) do update set
  name = excluded.name, category = excluded.category,
  usd_base = excluded.usd_base, us_ok = excluded.us_ok, meta = excluded.meta,
  image = excluded.image;

-- Expansion categories (2026-11-28) — DRAFT PRICES, Joh to confirm.
-- Draft logic: AliExpress sourcing cost x ~2.75, rounded to .99.
--   E27 bulbs 4pk:      cost $1.09  -> 2.99    | E27/B22/E14 10pk: cost $1.09 -> 2.99
--   Corn bulb:          cost $1.09  -> 2.99    | 60W PD cable:     cost $1.86 -> 4.99
--   Baseus 100W cable:  cost $2.53  -> 6.99    | Braided 2.4A:     cost $1.41 -> 3.99
--   Right-angle 120W:   cost $2.24  -> 5.99    | UK strip 5-gang:  cost ~$4.90 -> 12.99
--   Tuya WiFi 16A:      cost $5.62  -> 14.99   | Tuya Zigbee 20A:  cost ~$4.05 -> 10.99
--   SONOFF S60 UK:      cost ~$5.93 -> 15.99   | Cabinet light:    cost $1.76 -> 4.99
--   Night light:        cost $1.60  -> 3.99    | PIR strip:        cost $1.35 -> 3.99
--   Bar light:          cost $5.39  -> 14.99   | Type-C night 2pk: cost $10.81 -> 29.99
-- us_ok: sensor lights + USB-C cables are LOW-VOLTAGE USB accessories (5V / USB-C),
-- no mains UL/ETL listing applies, so they are true (sellable in the US). Every
-- mains product stays false until its UL/ETL file is verified — including the
-- wide-voltage corn bulb (E26 variant ready, certification not yet verified).
-- The UK 6-way strip was NOT added: no verified UK-only 6-way retail listing
-- with a fetchable photo; the candidates found were universal-socket types
-- (must not sell) or B2B LDNIO. The GU10 10-pack from the expansion list is
-- the same product as lumora-gu10-bulbs-10 — not duplicated here.

insert into public.products (sku, name, category, usd_base, us_ok, meta, image) values
  ('lumora-e27-bulbs-4',         'E27 LED Bulbs, 4-pack',               'bulbs',  2.99, false, '10-20W · E27 · AC 220-240V · dimmable', 'images/products/e27-bulbs-4.jpg'),
  ('lumora-e27-b22-e14-bulbs-10','E27 / B22 / E14 LED Bulbs, 10-pack',  'bulbs',  2.99, false, '3-20W · E27 / B22 / E14 · AC 220V · 10 pcs', 'images/products/e27-b22-e14-bulbs-10.jpg'),
  ('lumora-corn-bulb',           'LED Corn Bulb, wide voltage',        'bulbs',  2.99, false, '12-100W sizes · E26 / E27 / B22 · AC 110-220V', 'images/products/corn-bulb.jpg'),
  ('lumora-sensor-cabinet',      'Motion Sensor Cabinet Light, USB',   'sensor', 4.99, true,  'USB rechargeable · 20-50 cm · 3 colour temps · no wiring', 'images/products/sensor-cabinet-light.jpg'),
  ('lumora-sensor-night',        'Motion Sensor Night Light, USB',     'sensor', 3.99, true,  'USB rechargeable · PIR motion sensor · magnetic mount', 'images/products/sensor-night-light.jpg'),
  ('lumora-sensor-pir-strip',    'PIR Motion Sensor LED Strip, 5V USB','sensor', 3.99, true,  '5V USB · 0.5-5 m · 320 LEDs/m · 3 modes · dimmable', 'images/products/sensor-pir-strip.jpg'),
  ('lumora-sensor-bar',          'Motion Sensor Bar Light, USB',       'sensor', 14.99, true, 'USB rechargeable · motion sensor · 3 colour temps', 'images/products/sensor-bar-light.jpg'),
  ('lumora-sensor-night-typec',  'Type-C Motion Night Light, 2-pack',  'sensor', 29.99, true, 'Type-C rechargeable · 76 LEDs · PIR sensor · 2-pack', 'images/products/sensor-night-typec.jpg'),
  ('lumora-usbc-60w-pd',         'USB-C Cable 60W PD, braided',        'cables', 4.99, true,  '60W PD · USB-C to USB-C · braided · metal case', 'images/products/usbc-60w-pd.jpg'),
  ('lumora-usbc-baseus-100w',    'Baseus USB-C Cable 100W 5A',         'cables', 6.99, true,  '100W · 5A · USB-C to USB-C · braided', 'images/products/usbc-baseus-100w.jpg'),
  ('lumora-usbc-braided-24a',    'Braided USB-C Cable 2.4A',           'cables', 3.99, true,  '2.4A · USB-A to USB-C · nylon braided', 'images/products/usbc-braided-24a.jpg'),
  ('lumora-usbc-rightangle-120w','Right-Angle USB-C Cable 120W 6A',    'cables', 5.99, true,  '120W · 6A · 90 deg right angle · braided', 'images/products/usbc-rightangle.jpg'),
  ('lumora-tuya-plug-16a',       'Tuya WiFi Smart Plug UK 16A',        'plug',  14.99, false, '16A · WiFi 2.4G · energy meter · Smart Life / Tuya', 'images/products/tuya-plug-16a.jpg'),
  ('lumora-tuya-plug-20a',       'Tuya Zigbee Smart Plug UK 20A',      'plug',  10.99, false, '20A · Zigbee · power monitor · Smart Life / Tuya', 'images/products/tuya-plug-20a.jpg'),
  ('lumora-sonoff-s60-uk',       'SONOFF S60 UK Smart Plug 13A',       'plug',  15.99, false, '13A · WiFi · power monitor · overload protection', 'images/products/sonoff-s60-uk.jpg'),
  ('lumora-uk-strip-5gang',      'UK Extension Lead, 5-gang',          'power', 12.99, false, '13A · 5 x Type G · surge protected · 2 m lead · fused plug', 'images/products/uk-strip-5gang.jpg')
on conflict (sku) do update set
  name = excluded.name, category = excluded.category,
  usd_base = excluded.usd_base, us_ok = excluded.us_ok, meta = excluded.meta,
  image = excluded.image;
