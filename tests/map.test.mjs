
import assert from 'node:assert/strict';

import {
  RIVER_PATH,
  STATION_LOCATIONS,
  SETTLEMENTS,
  SIRENS,
  MONITORING_POSTS,
  RISK_ZONES,
  ROADS,
  BRIDGES,
  ROAD_GRAPH,
  EVACUATION_ROUTES,
  EVACUATION_POINTS,
} from '../src/data/mapData.js';

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function pointToSegmentDistance(point, start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;

  if (dx === 0 && dy === 0) return distance(point, start);

  const t = Math.max(
    0,
    Math.min(
      1,
      ((point.x - start.x) * dx + (point.y - start.y) * dy) /
        (dx * dx + dy * dy),
    ),
  );

  return distance(point, {
    x: start.x + t * dx,
    y: start.y + t * dy,
  });
}

function distanceToRiver(point) {
  let minimum = Infinity;

  for (let i = 0; i < RIVER_PATH.length - 1; i += 1) {
    minimum = Math.min(
      minimum,
      pointToSegmentDistance(point, RIVER_PATH[i], RIVER_PATH[i + 1]),
    );
  }

  return minimum;
}

function pointInPolygon(point, polygon) {
  const vertices = polygon.points;
  let inside = false;

  for (
    let i = 0, j = vertices.length - 1;
    i < vertices.length;
    j = i, i += 1
  ) {
    const a = vertices[i];
    const b = vertices[j];

    const intersects =
      a.y > point.y !== b.y > point.y &&
      point.x <
        ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x;

    if (intersects) inside = !inside;
  }

  return inside;
}

function test(name, callback) {
  try {
    callback();
    console.log(`✓ ${name}`);
  } catch (error) {
    console.error(`✗ ${name}`);
    console.error(`  ${error.message}`);
    process.exitCode = 1;
  }
}

console.log('\n=== FLOWSAFE MAP DATA TEST ===\n');

test('Terdapat tepat 8 stasiun dengan ID S01–S08', () => {
  assert.equal(STATION_LOCATIONS.length, 8);

  for (let i = 1; i <= 8; i += 1) {
    const id = `S${String(i).padStart(2, '0')}`;
    assert.ok(STATION_LOCATIONS.some((station) => station.id === id), `${id} tidak ditemukan`);
  }
});

test('Terdapat tepat 5 area permukiman', () => {
  assert.equal(SETTLEMENTS.length, 5);

  for (const settlement of SETTLEMENTS) {
    assert.ok(settlement.points.length >= 3, `${settlement.id} bukan polygon valid`);
  }
});

test('Terdapat tepat 6 sirene dan semua berada di dalam permukiman', () => {
  assert.equal(SIRENS.length, 6);

  for (const siren of SIRENS) {
    const settlement = SETTLEMENTS.find(
      (item) => item.id === siren.settlementId,
    );

    assert.ok(settlement, `Permukiman ${siren.settlementId} tidak ditemukan`);
    assert.ok(
      pointInPolygon(siren, settlement),
      `${siren.id} berada di luar polygon ${settlement.id}`,
    );
  }
});

test('Semua sirene berjarak minimal 50 unit dari sungai', () => {
  for (const siren of SIRENS) {
    const distance = distanceToRiver(siren);
    assert.ok(
      distance >= 50,
      `${siren.id} terlalu dekat dengan sungai: ${distance.toFixed(2)} unit`,
    );
  }
});

test('Terdapat tepat 3 pos pemantauan', () => {
  assert.equal(MONITORING_POSTS.length, 3);
});

test('Semua pos berjarak minimal 120 unit dari sungai', () => {
  for (const post of MONITORING_POSTS) {
    const distance = distanceToRiver(post);

    assert.ok(
      distance >= 120,
      `${post.id} terlalu dekat dengan sungai: ${distance.toFixed(2)} unit`,
    );
  }
});

test('Semua pos berada di luar zona BAHAYA', () => {
  const dangerZones = RISK_ZONES.filter((zone) => zone.level === 'BAHAYA');

  for (const post of MONITORING_POSTS) {
    for (const zone of dangerZones) {
      assert.ok(
        !pointInPolygon(post, zone),
        `${post.id} berada di dalam ${zone.id}`,
      );
    }
  }
});

test('Terdapat tepat 7 zona risiko', () => {
  assert.equal(RISK_ZONES.length, 7);
});

test('Terdapat 2 jembatan dengan referensi jalan valid', () => {
  assert.equal(BRIDGES.length, 2);

  for (const bridge of BRIDGES) {
    assert.ok(
      ROADS.some((road) => road.id === bridge.roadId),
      `Jalan ${bridge.roadId} untuk ${bridge.id} tidak ditemukan`,
    );
  }
});

test('Graf jalan terhubung dari seluruh node', () => {
  const nodes = ROAD_GRAPH.nodes;
  const edges = ROAD_GRAPH.edges;

  assert.ok(nodes.length > 0, 'Graf tidak memiliki node');

  const adjacency = new Map(nodes.map((node) => [node.id, []]));

  for (const edge of edges) {
    assert.ok(adjacency.has(edge.from), `Node asal ${edge.from} tidak valid`);
    assert.ok(adjacency.has(edge.to), `Node tujuan ${edge.to} tidak valid`);

    adjacency.get(edge.from).push(edge.to);
    adjacency.get(edge.to).push(edge.from);
  }

  const visited = new Set();
  const queue = [nodes[0].id];

  while (queue.length > 0) {
    const current = queue.shift();

    if (visited.has(current)) continue;
    visited.add(current);

    for (const next of adjacency.get(current)) {
      if (!visited.has(next)) queue.push(next);
    }
  }

  assert.equal(
    visited.size,
    nodes.length,
    `Graf tidak sepenuhnya terhubung: ${visited.size}/${nodes.length} node`,
  );
});

test('Semua rute evakuasi memiliki referensi node dan tujuan valid', () => {
  const nodeIds = new Set(ROAD_GRAPH.nodes.map((node) => node.id));
  const settlementIds = new Set(SETTLEMENTS.map((item) => item.id));
  const destinationIds = new Set(EVACUATION_POINTS.map((item) => item.id));

  for (const route of EVACUATION_ROUTES) {
    assert.ok(settlementIds.has(route.settlementId), `Permukiman rute ${route.id} tidak valid`);
    assert.ok(destinationIds.has(route.destination), `Tujuan rute ${route.id} tidak valid`);
    assert.ok(route.path.length > 0, `Rute ${route.id} tidak memiliki jalur`);

    for (const nodeId of route.path) {
      assert.ok(nodeIds.has(nodeId), `Node ${nodeId} pada ${route.id} tidak ditemukan`);
    }
  }
});

test('Semua ID objek unik', () => {
  const allObjects = [
    ...STATION_LOCATIONS,
    ...SETTLEMENTS,
    ...SIRENS,
    ...MONITORING_POSTS,
    ...RISK_ZONES,
    ...ROADS,
    ...BRIDGES,
    ...EVACUATION_POINTS,
    ...EVACUATION_ROUTES,
  ];

  const ids = allObjects.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length, 'Ditemukan ID objek yang duplikat');
});

console.log('\n=== SELESAI ===\n');