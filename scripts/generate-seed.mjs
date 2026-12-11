import fs from 'node:fs';
import path from 'node:path';
import {
  STATION_LOCATIONS,
  SETTLEMENTS,
  SIRENS,
  EVACUATION_POINTS,
  ROAD_GRAPH,
  RISK_ZONES,
} from '../src/data/mapData.js';

const esc = (val) => `'${String(val).replace(/'/g, "''")}'`;
const json = (val) => `${esc(JSON.stringify(val))}::jsonb`;

const lines = [
  '-- Dihasilkan otomatis oleh scripts/generate-seed.mjs dari src/data/mapData.js',
  'begin;',
  '',
];

for (const st of STATION_LOCATIONS) {
  const section =
    st.order <= 2 ? 'hulu' : st.order <= 5 ? 'tengah' : st.order <= 7 ? 'hilir' : 'muara';
  lines.push(
    `insert into stations (id, code, name, river_order, x, y, section, active) values (${esc(st.id)}, ${esc(st.code)}, ${esc(st.name)}, ${st.order}, ${st.x}, ${st.y}, ${esc(section)}, true) on conflict (id) do nothing;`
  );
}

lines.push('');
for (const sm of SETTLEMENTS) {
  lines.push(
    `insert into settlements (id, name, population, polygon) values (${esc(sm.id)}, ${esc(sm.name)}, 1000, ${json(sm.points)}) on conflict (id) do nothing;`
  );
}

lines.push('');
for (const sr of SIRENS) {
  lines.push(
    `insert into sirens (id, name, settlement_id, x, y, radius) values (${esc(sr.id)}, ${esc(sr.name)}, ${esc(sr.settlementId)}, ${sr.x}, ${sr.y}, 140) on conflict (id) do nothing;`
  );
}

lines.push('');
for (const post of EVACUATION_POINTS) {
  lines.push(
    `insert into posts (id, name, x, y, capacity, node_id) values (${esc(post.id)}, ${esc(post.name)}, ${post.x}, ${post.y}, 500, null) on conflict (id) do nothing;`
  );
}

lines.push('');
for (const node of ROAD_GRAPH.nodes) {
  lines.push(
    `insert into road_nodes (id, x, y) values (${esc(node.id)}, ${node.x}, ${node.y}) on conflict (id) do nothing;`
  );
}

lines.push('');
for (const edge of ROAD_GRAPH.edges) {
  const from = ROAD_GRAPH.nodes.find((n) => n.id === edge.from);
  const to = ROAD_GRAPH.nodes.find((n) => n.id === edge.to);
  const length = from && to ? Math.hypot(to.x - from.x, to.y - from.y).toFixed(2) : 0;
  lines.push(
    `insert into road_edges (id, from_node, to_node, kind, length) values (${esc(edge.id)}, ${esc(edge.from)}, ${esc(edge.to)}, 'local', ${length}) on conflict (id) do nothing;`
  );
}

lines.push('');
for (const zone of RISK_ZONES) {
  lines.push(
    `insert into flood_zones (id, name, station_ids, lowland, reach) values (${esc(zone.id)}, ${esc(zone.name)}, '{}', 1.0, '[30, 60, 100]'::jsonb) on conflict (id) do nothing;`
  );
}

lines.push('', 'commit;', '');

const outPath = path.resolve(process.cwd(), 'supabase/seed.sql');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Seed SQL berhasil ditulis ke ${outPath}`);
