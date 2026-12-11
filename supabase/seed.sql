-- Seed data dummy FLOWSAFE (sumber kebenaran: src/data/mapData.js)
begin;

insert into stations (id, code, name, river_order, x, y, section, active) values
  ('S01', 'S01', 'Stasiun 01 — Hulu', 1, 85, 307, 'hulu', true),
  ('S02', 'S02', 'Stasiun 02 — Hulu Tengah', 2, 205, 305, 'hulu', true),
  ('S03', 'S03', 'Stasiun 03 — Tengah Hulu', 3, 330, 321, 'tengah', true),
  ('S04', 'S04', 'Stasiun 04 — Tengah', 4, 455, 329, 'tengah', true),
  ('S05', 'S05', 'Stasiun 05 — Tengah Hilir', 5, 590, 316, 'tengah', true),
  ('S06', 'S06', 'Stasiun 06 — Hilir Tengah', 6, 720, 343, 'hilir', true),
  ('S07', 'S07', 'Stasiun 07 — Hilir', 7, 850, 334, 'hilir', true),
  ('S08', 'S08', 'Stasiun 08 — Muara', 8, 940, 350, 'muara', true)
on conflict (id) do nothing;

insert into settlements (id, name, population, polygon) values
  ('K01', 'Permukiman Hulu', 1000, '[{"x":45,"y":55},{"x":235,"y":55},{"x":255,"y":205},{"x":205,"y":245},{"x":65,"y":220}]'::jsonb),
  ('K02', 'Permukiman Utara', 1000, '[{"x":285,"y":45},{"x":475,"y":55},{"x":490,"y":215},{"x":435,"y":245},{"x":300,"y":215}]'::jsonb),
  ('K03', 'Permukiman Tengah', 1000, '[{"x":520,"y":55},{"x":715,"y":55},{"x":735,"y":215},{"x":675,"y":245},{"x":535,"y":215}]'::jsonb),
  ('K04', 'Permukiman Hilir', 1000, '[{"x":755,"y":65},{"x":955,"y":65},{"x":955,"y":220},{"x":900,"y":245},{"x":770,"y":215}]'::jsonb),
  ('K05', 'Permukiman Selatan', 1000, '[{"x":335,"y":440},{"x":590,"y":435},{"x":620,"y":595},{"x":365,"y":600}]'::jsonb)
on conflict (id) do nothing;

insert into sirens (id, name, settlement_id, x, y, radius) values
  ('SR01', 'Sirene Hulu 01', 'K01', 130, 130, 140),
  ('SR02', 'Sirene Utara 01', 'K02', 365, 125, 140),
  ('SR03', 'Sirene Tengah 01', 'K03', 620, 130, 140),
  ('SR04', 'Sirene Hilir 01', 'K04', 845, 130, 140),
  ('SR05', 'Sirene Selatan 01', 'K05', 425, 510, 140),
  ('SR06', 'Sirene Selatan 02', 'K05', 550, 530, 140)
on conflict (id) do nothing;

insert into posts (id, name, x, y, capacity, node_id) values
  ('EP01', 'Posko Barat', 125, 520, 500, 'N12'),
  ('EP02', 'Balai Evakuasi Selatan', 480, 560, 500, 'N11'),
  ('EP03', 'Posko Timur', 825, 520, 500, 'N13')
on conflict (id) do nothing;

insert into road_nodes (id, x, y) values
  ('N01', 80, 245), ('N02', 260, 245), ('N03', 480, 245), ('N04', 730, 245), ('N05', 920, 245),
  ('N06', 80, 430), ('N07', 260, 430), ('N08', 480, 430), ('N09', 730, 430), ('N10', 920, 430),
  ('N11', 480, 560), ('N12', 80, 560), ('N13', 920, 560)
on conflict (id) do nothing;

insert into road_edges (id, from_node, to_node, kind, length) values
  ('R01', 'N01', 'N02', 'highway', 180),
  ('R02', 'N02', 'N03', 'highway', 220),
  ('R03', 'N03', 'N04', 'highway', 250),
  ('R04', 'N04', 'N05', 'highway', 190),
  ('R05', 'N01', 'N06', 'connector', 185),
  ('R06', 'N02', 'N07', 'connector', 185),
  ('R07', 'N03', 'N08', 'bridge', 185),
  ('R08', 'N04', 'N09', 'connector', 185),
  ('R09', 'N05', 'N10', 'connector', 185),
  ('R10', 'N06', 'N07', 'local', 180),
  ('R11', 'N07', 'N08', 'local', 220),
  ('R12', 'N08', 'N09', 'bridge', 250),
  ('R13', 'N09', 'N10', 'local', 190),
  ('R14', 'N07', 'N11', 'local', 255.54),
  ('R15', 'N11', 'N12', 'local', 400),
  ('R16', 'N11', 'N13', 'local', 440),
  ('R17', 'N12', 'N06', 'local', 130),
  ('R18', 'N13', 'N10', 'local', 130),
  ('R19', 'N03', 'N07', 'connector', 287.45),
  ('R20', 'N04', 'N09', 'connector', 185)
on conflict (id) do nothing;

insert into flood_zones (id, name, station_ids, lowland, reach) values
  ('Z01', 'Zona Hulu', array['S01','S02'], 1.0, '[30, 60, 100]'::jsonb),
  ('Z02', 'Zona Hulu Tengah', array['S02','S03'], 1.0, '[30, 60, 100]'::jsonb),
  ('Z03', 'Zona Tengah Hulu', array['S03','S04'], 1.2, '[30, 60, 100]'::jsonb),
  ('Z04', 'Zona Tengah', array['S04','S05'], 1.2, '[30, 60, 100]'::jsonb),
  ('Z05', 'Zona Tengah Hilir', array['S05','S06'], 1.3, '[30, 60, 100]'::jsonb),
  ('Z06', 'Zona Hilir Tengah', array['S06','S07'], 1.4, '[30, 60, 100]'::jsonb),
  ('Z07', 'Zona Muara', array['S07','S08'], 1.5, '[30, 60, 100]'::jsonb)
on conflict (id) do nothing;

commit;
