
import {
    STATION_LOCATIONS,
    SETTLEMENTS,
    SIRENS,
    RISK_ZONES,
    ROAD_GRAPH,
    BRIDGES,
    EVACUATION_ROUTES,
    EVACUATION_POINTS,
} from '../data/mapData.js';

import {
    assessAll,
    DEFAULT_THRESHOLDS,
    LEVELS,
} from './riskEngine.js';

import { Graph } from '../structures/Graph.js';
import { Tree } from '../structures/Tree.js';
import {
    traverseTreePreOrder,
    findInTreeRecursive,
    collectTreeLeaves,
} from '../structures/recursiveTraversal.js';

// Rute evakuasi hanya ditampilkan pada status BAHAYA.
export const ROUTE_VISIBLE_FROM = 'BAHAYA';

const STATUS_RANK = {
    OFFLINE: -1,
    NORMAL: 0,
    WASPADA: 1,
    SIAGA: 2,
    BAHAYA: 3,
};

const ROAD_STATUS = {
    SAFE: 0,
    RISKY: 1,
    CLOSED: 2,
};

function normalizeStatus(status) {
    const value = String(status ?? 'NORMAL').toUpperCase();

    return STATUS_RANK[value] !== undefined ? value : 'NORMAL';
}

function getRank(status) {
    return STATUS_RANK[normalizeStatus(status)] ?? 0;
}

function maxStatus(statuses) {
    return statuses.reduce(
        (highest, current) =>
            getRank(current) > getRank(highest) ? current : highest,
        'NORMAL'
    );
}

function distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
}

function polygonCenter(points = []) {
    if (!points.length) return { x: 0, y: 0 };

    const total = points.reduce(
        (result, point) => ({
            x: result.x + point.x,
            y: result.y + point.y,
        }),
        { x: 0, y: 0 }
    );

    return {
        x: total.x / points.length,
        y: total.y / points.length,
    };
}

function pointInPolygon(point, polygon = []) {
    if (polygon.length < 3) return false;

    let inside = false;

    for (
        let i = 0, j = polygon.length - 1;
        i < polygon.length;
        j = i++
    ) {
        const a = polygon[i];
        const b = polygon[j];

        const intersects =
            a.y > point.y !== b.y > point.y &&
            point.x <
            ((b.x - a.x) * (point.y - a.y)) /
            ((b.y - a.y) || Number.EPSILON) +
            a.x;

        if (intersects) inside = !inside;
    }

    return inside;
}

function orientation(a, b, c) {
    const value =
        (b.y - a.y) * (c.x - b.x) -
        (b.x - a.x) * (c.y - b.y);

    if (Math.abs(value) < 0.000001) return 0;

    return value > 0 ? 1 : 2;
}

function onSegment(a, b, c) {
    return (
        b.x <= Math.max(a.x, c.x) &&
        b.x >= Math.min(a.x, c.x) &&
        b.y <= Math.max(a.y, c.y) &&
        b.y >= Math.min(a.y, c.y)
    );
}

function segmentsIntersect(p1, q1, p2, q2) {
    const o1 = orientation(p1, q1, p2);
    const o2 = orientation(p1, q1, q2);
    const o3 = orientation(p2, q2, p1);
    const o4 = orientation(p2, q2, q1);

    if (o1 !== o2 && o3 !== o4) return true;

    if (o1 === 0 && onSegment(p1, p2, q1)) return true;
    if (o2 === 0 && onSegment(p1, q2, q1)) return true;
    if (o3 === 0 && onSegment(p2, p1, q2)) return true;
    if (o4 === 0 && onSegment(p2, q1, q2)) return true;

    return false;
}

function segmentIntersectsPolygon(start, end, polygon = []) {
    if (polygon.length < 3) return false;

    if (
        pointInPolygon(start, polygon) ||
        pointInPolygon(end, polygon)
    ) {
        return true;
    }

    for (let i = 0; i < polygon.length; i++) {
        const a = polygon[i];
        const b = polygon[(i + 1) % polygon.length];

        if (segmentsIntersect(start, end, a, b)) {
            return true;
        }
    }

    return false;
}

function getNearestStation(point) {
    if (!STATION_LOCATIONS.length) return null;

    return STATION_LOCATIONS.reduce((nearest, station) => {
        if (!nearest) return station;

        return distance(point, station) < distance(point, nearest)
            ? station
            : nearest;
    }, null);
}

function getNearestZone(point, zoneRisks = []) {
    if (!zoneRisks.length) return null;

    return zoneRisks.reduce((nearest, zone) => {
        const center = polygonCenter(zone.points);

        if (!nearest) return zone;

        return distance(point, center) <
            distance(point, polygonCenter(nearest.points))
            ? zone
            : nearest;
    }, null);
}

function getNode(nodeId) {
    return ROAD_GRAPH.nodes.find((node) => node.id === nodeId);
}

function nearestNode(point) {
    if (!point || !ROAD_GRAPH.nodes.length) return null;

    return ROAD_GRAPH.nodes.reduce((nearest, node) => {
        if (!nearest) return node;

        return distance(point, node) < distance(point, nearest)
            ? node
            : nearest;
    }, null);
}

// ======================================================
// 1. RISIKO ZONA
// ======================================================

export function computeZoneRisks(
    stations = [],
    thresholds = DEFAULT_THRESHOLDS
) {
    const safeStations = Array.isArray(stations) ? stations : [];

    const assessment = assessAll(
        safeStations,
        thresholds || DEFAULT_THRESHOLDS
    );

    return RISK_ZONES.map((zone) => {
        const center = polygonCenter(zone.points);
        const nearest = getNearestStation(center);

        const stationIndex = nearest
            ? safeStations.findIndex(
                (station) => station.id === nearest.id
            )
            : -1;

        const station = stationIndex >= 0
            ? safeStations[stationIndex]
            : null;

        const evaluated = stationIndex >= 0
            ? assessment.per[stationIndex]
            : null;

        const status = !station || !station.online
            ? 'OFFLINE'
            : normalizeStatus(evaluated?.level ?? station.risk);

        return {
            ...zone,
            status,
            level: status,
            stationId: station?.id ?? null,
            stationName: station?.name ?? 'Sensor tidak tersedia',
            stationOnline: Boolean(station?.online),
            sensorLevel: station?.level ?? null,
            sensorRain: station?.rain ?? null,
            sensorRise: station?.rise ?? null,
            reasons: evaluated?.reasons ?? [
                'Data sensor tidak tersedia',
            ],
        };
    });
}

// ======================================================
// 2. STATUS PERMUKIMAN
// ======================================================

export function computeSettlementStatus(zoneRisks = []) {
    return SETTLEMENTS.map((settlement) => {
        const center = polygonCenter(settlement.points);
        const nearestZone = getNearestZone(center, zoneRisks);

        const status = nearestZone
            ? normalizeStatus(nearestZone.status)
            : 'OFFLINE';

        return {
            ...settlement,
            status,
            level: status,
            zoneId: nearestZone?.id ?? null,
            zoneName: nearestZone?.name ?? 'Zona tidak tersedia',
            reasons: nearestZone?.reasons ?? [
                'Belum ada data risiko zona',
            ],
        };
    });
}

// ======================================================
// 3. KEAMANAN RUAS JALAN
// ======================================================

export function computeRoadSafety(zoneRisks = []) {
    return ROAD_GRAPH.edges.map((edge) => {
        const start = getNode(edge.from);
        const end = getNode(edge.to);

        if (!start || !end) {
            return {
                ...edge,
                status: 'CLOSED',
                reason: 'Node jalan tidak valid',
                affectedZones: [],
                bridge: false,
            };
        }

        const affectedZones = zoneRisks.filter((zone) =>
            segmentIntersectsPolygon(
                start,
                end,
                zone.points
            )
        );

        const affectedStatuses = affectedZones.map(
            (zone) => normalizeStatus(zone.status)
        );

        const highestStatus = affectedStatuses.length
            ? maxStatus(affectedStatuses)
            : 'NORMAL';

        let status = 'SAFE';
        let reason = 'Jalan aman pada simulasi';

        if (highestStatus === 'BAHAYA') {
            status = 'CLOSED';
            reason = 'Jalan ditutup karena zona berstatus BAHAYA';
        } else if (highestStatus === 'SIAGA') {
            status = 'RISKY';
            reason = 'Jalan berisiko karena zona berstatus SIAGA';
        } else if (highestStatus === 'WASPADA') {
            status = 'RISKY';
            reason = 'Jalan perlu diwaspadai';
        } else if (highestStatus === 'OFFLINE') {
            status = 'UNKNOWN';
            reason = 'Data sensor zona tidak tersedia';
        }

        const bridge = BRIDGES.some(
            (item) => item.roadId === edge.id
        );

        return {
            ...edge,
            status,
            reason,
            affectedZones: affectedZones.map((zone) => zone.id),
            bridge,
            highestZoneStatus: highestStatus,
        };
    });
}

// ======================================================
// 4. PENCARIAN JALUR TERPENDEK (GRAPH + DIJKSTRA MANUAL)
// ======================================================

export function buildRoadGraph() {
    const graph = new Graph();

    for (const node of ROAD_GRAPH.nodes) {
        graph.addVertex(node.id, node);
    }

    for (const edge of ROAD_GRAPH.edges) {
        const start = getNode(edge.from);
        const end = getNode(edge.to);
        if (!start || !end) continue;

        graph.addEdge(edge.from, edge.to, distance(start, end), {
            meta: { id: edge.id },
        });
    }

    return graph;
}

function findPath(startId, endId, roadSafety = []) {
    const graph = buildRoadGraph();

    if (!graph.hasVertex(startId) || !graph.hasVertex(endId)) {
        return null;
    }

    if (startId === endId) {
        return {
            path: [startId],
            distance: 0,
        };
    }

    const safetyById = new Map(
        roadSafety.map((edge) => [edge.id, edge])
    );

    const result = graph.dijkstra(startId, endId, {
        edgeWeight: (edge) => {
            const safety = safetyById.get(edge.meta?.id);

            // Jalan tertutup tidak boleh dilewati.
            if (safety?.status === 'CLOSED') return Infinity;

            // Jalan berisiko tetap dapat dipilih jika diperlukan,
            // tetapi mendapat penalti agar jalur aman lebih diprioritaskan.
            const penalty = safety?.status === 'RISKY' ? 10000 : 0;
            return edge.weight + penalty;
        },
    });

    if (!result) return null;

    // Hitung panjang geometris asli, tanpa penalti.
    let totalDistance = 0;

    for (let i = 0; i < result.path.length - 1; i++) {
        const a = getNode(result.path[i]);
        const b = getNode(result.path[i + 1]);

        totalDistance += distance(a, b);
    }

    return {
        path: result.path,
        distance: totalDistance,
    };
}

// ======================================================
// 5. RUTE EVAKUASI
// ======================================================

export function computeEvacuationRoutes(
    zoneRisks = [],
    roadSafety = []
) {
    const settlementStatuses =
        computeSettlementStatus(zoneRisks);

    return EVACUATION_ROUTES.map((route) => {
        const settlement = SETTLEMENTS.find(
            (item) => item.id === route.settlementId
        );

        const settlementStatus = settlementStatuses.find(
            (item) => item.id === route.settlementId
        );

        const destinationId =
            route.destination ?? route.destinationId;

        const destination = EVACUATION_POINTS.find(
            (point) => point.id === destinationId
        );

        const startId = route.path?.[0];

        const destinationNode = destination
            ? nearestNode(destination)
            : null;

        const result =
            startId && destinationNode
                ? findPath(
                    startId,
                    destinationNode.id,
                    roadSafety
                )
                : null;

        const path = result?.path ?? null;

        const pathEdges = path
            ? roadSafety.filter((edge) =>
                path.some(
                    (id, index) =>
                        index < path.length - 1 &&
                        (
                            (edge.from === id &&
                                edge.to === path[index + 1]) ||
                            (edge.to === id &&
                                edge.from === path[index + 1])
                        )
                )
            )
            : [];

        const hasRiskyRoad = pathEdges.some(
            (edge) =>
                edge.status === 'RISKY' ||
                edge.status === 'UNKNOWN'
        );

        const routeStatus = !path
            ? 'NO_ROUTE'
            : hasRiskyRoad
                ? 'RISKY'
                : 'SAFE';

        const visible =
            getRank(settlementStatus?.status) >=
            getRank(ROUTE_VISIBLE_FROM);

        return {
            ...route,
            destinationId,
            settlementName:
                settlement?.name ?? route.settlementId,
            destinationName:
                destination?.name ?? destinationId,
            status: routeStatus,
            path,
            distance: result?.distance ?? null,
            visible,
            reason: !path
                ? 'Tidak ditemukan jalur yang dapat dilalui'
                : hasRiskyRoad
                    ? 'Rute melewati jalan berisiko atau belum terverifikasi'
                    : 'Rute tersedia pada simulasi',
        };
    });
}

// ======================================================
// 6. NARASI KONDISI PETA
// ======================================================

export function buildMapNarrative(
    zoneRisks = [],
    settlementStatuses = [],
    roadSafety = [],
    evacuationRoutes = []
) {
    const validZones = zoneRisks.filter(
        (zone) => zone.status !== 'OFFLINE'
    );

    const overallStatus = validZones.length
        ? maxStatus(validZones.map((zone) => zone.status))
        : 'OFFLINE';

    const affectedSettlements = settlementStatuses.filter(
        (settlement) =>
            getRank(settlement.status) >= getRank('WASPADA')
    );

    const closedRoads = roadSafety.filter(
        (road) => road.status === 'CLOSED'
    );

    const riskyRoads = roadSafety.filter(
        (road) => road.status === 'RISKY'
    );

    const visibleRoutes = evacuationRoutes.filter(
        (route) => route.visible
    );

    let title = 'Kondisi wilayah normal';
    let message =
        'Belum terdeteksi peningkatan risiko pada zona pemantauan. Tetap pantau perubahan data sensor.';

    if (overallStatus === 'OFFLINE') {
        title = 'Data pemantauan tidak tersedia';
        message =
            'Status risiko belum dapat ditentukan karena data sensor tidak tersedia.';
    } else if (overallStatus === 'WASPADA') {
        title = 'Peningkatan kewaspadaan';
        message =
            'Terdapat zona dengan status WASPADA. Pantau perkembangan ketinggian air dan curah hujan.';
    } else if (overallStatus === 'SIAGA') {
        title = 'Wilayah dalam status siaga';
        message =
            'Beberapa zona menunjukkan kondisi SIAGA. Periksa akses jalan dan kesiapan titik evakuasi.';
    } else if (overallStatus === 'BAHAYA') {
        title = 'Peringatan bahaya banjir';
        message =
            'Terdapat zona berstatus BAHAYA. Periksa jalur evakuasi yang tersedia dan ikuti arahan petugas.';
    }

    return {
        status: overallStatus,
        title,
        message,
        affectedSettlements,
        affectedSettlementCount: affectedSettlements.length,
        closedRoadCount: closedRoads.length,
        riskyRoadCount: riskyRoads.length,
        routeSummary: {
            total: evacuationRoutes.length,
            visible: visibleRoutes.length,
            safe: visibleRoutes.filter(
                (route) => route.status === 'SAFE'
            ).length,
            risky: visibleRoutes.filter(
                (route) => route.status === 'RISKY'
            ).length,
            unavailable: visibleRoutes.filter(
                (route) => route.status === 'NO_ROUTE'
            ).length,
        },
        visibleRouteCount: visibleRoutes.length,
    };
}

// ======================================================
// 7. HIERARKI WILAYAH (TREE + PENELUSURAN REKURSIF)
// ======================================================

export function buildRegionHierarchyTree(
    zoneRisks = [],
    settlementStatuses = [],
    activeSirenIds = []
) {
    const activeSet = new Set(activeSirenIds);
    const validZones = zoneRisks.filter((z) => z.status !== 'OFFLINE');
    const overallStatus = validZones.length
        ? maxStatus(validZones.map((z) => z.status))
        : 'OFFLINE';

    const tree = new Tree('REGION', {
        type: 'Wilayah',
        name: 'Wilayah Simulasi FLOWSAFE',
        status: overallStatus,
    });

    for (const zone of zoneRisks) {
        tree.addChild('REGION', zone.id, {
            type: 'Zona',
            name: zone.name,
            status: normalizeStatus(zone.status),
            stationId: zone.stationId ?? null,
        });
    }

    for (const settlement of settlementStatuses) {
        const parentZoneId = settlement.zoneId && tree.find(settlement.zoneId)
            ? settlement.zoneId
            : 'REGION';

        tree.addChild(parentZoneId, settlement.id, {
            type: 'Permukiman',
            name: settlement.name,
            status: normalizeStatus(settlement.status),
        });
    }

    for (const siren of SIRENS) {
        const parentId = siren.settlementId && tree.find(siren.settlementId)
            ? siren.settlementId
            : 'REGION';

        const active = activeSet.has(siren.id);
        tree.addChild(parentId, siren.id, {
            type: 'Sirene',
            name: siren.name,
            status: active ? 'AKTIF' : 'NONAKTIF',
        });
    }

    return tree;
}

export function searchRegionHierarchy(tree, query = '') {
    if (!tree?.root) {
        return { nodes: [], leaves: [], match: null, totalNodes: 0 };
    }

    const keyword = String(query).trim().toLowerCase();
    const nodes = [];

    traverseTreePreOrder(tree.root, (node, depth) => {
        const name = String(node.value?.name ?? '').toLowerCase();
        const id = String(node.id ?? '').toLowerCase();
        const type = String(node.value?.type ?? '').toLowerCase();
        const status = String(node.value?.status ?? '').toLowerCase();

        const matches =
            !keyword ||
            id.includes(keyword) ||
            name.includes(keyword) ||
            type.includes(keyword) ||
            status.includes(keyword);

        if (matches) {
            nodes.push({
                id: node.id,
                depth,
                ...node.value,
            });
        }
    });

    const match = keyword
        ? findInTreeRecursive(
            tree.root,
            (node) =>
                node.id.toLowerCase() === keyword ||
                String(node.value?.name ?? '').toLowerCase().includes(keyword)
        )
        : null;

    const leaves = collectTreeLeaves(tree.root).map((node) => ({
        id: node.id,
        ...node.value,
    }));

    return {
        nodes,
        leaves,
        match: match ? { id: match.id, ...match.value } : null,
        totalNodes: tree.size(),
    };
}
