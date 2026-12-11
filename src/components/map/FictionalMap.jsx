
import React from 'react';
import {
    MAP_WIDTH,
    MAP_HEIGHT,
    RIVER_PATH,
    STATION_LOCATIONS,
    SETTLEMENTS,
    SIRENS,
    MONITORING_POSTS,
    RISK_ZONES,
    ROAD_GRAPH,
    ROADS,
    BRIDGES,
    EVACUATION_POINTS,
} from '../../data/mapData';

const COLORS = {
    NORMAL: '#16a34a',
    WASPADA: '#eab308',
    SIAGA: '#f97316',
    BAHAYA: '#dc2626',
    UNKNOWN: '#64748b',
};

const severity = (value) => {
    const key = String(value ?? 'NORMAL').toUpperCase();
    return COLORS[key] ? key : 'NORMAL';
};

const pointString = (points = []) =>
    points.map((p) => `${p.x},${p.y}`).join(' ');

const riverPath = (points = []) =>
    points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

const labelStyle = {
    fontSize: 11,
    fontWeight: 700,
    fill: '#334155',
    paintOrder: 'stroke',
    stroke: '#ffffff',
    strokeWidth: 3,
    strokeLinejoin: 'round',
};

function Selectable({ onClick, children, ...props }) {
    return (
        <g
            {...props}
            onClick={onClick}
            style={{ cursor: onClick ? 'pointer' : 'default' }}
        >
            {children}
        </g>
    );
}

export default function FictionalMap({
    stationStatuses = {},
    activeSirenIds = [],
    zoneStatuses = {},
    settlementStatuses = {},
    evacuationRoutes = [],
    showRiskZones = true,
    showRoads = true,
    showRoutes = false,
    showStations = true,
    showSirens = true,
    showPosts = true,
    showSettlements = true,
    showBridges = true,
    showEvacuationPoints = true,
    selectedId = null,
    onSelect,
    className = '',
}) {
    const nodeById = Object.fromEntries(
        (ROAD_GRAPH?.nodes ?? []).map((node) => [node.id, node])
    );

    const select = (type, id, data, status, active) => {
        onSelect?.({ type, id, data, status, active });
    };

    const riverPoints = Array.isArray(RIVER_PATH) ? RIVER_PATH : [];

    return (
        <div className={`w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 ${className}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2">
                <div className="text-xs font-bold tracking-wide text-slate-700">
                    PETA FIKTIF — BUKAN WILAYAH NYATA
                </div>
                <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800">
                    SIMULATION
                </span>
            </div>

            <svg
                viewBox={`0 0 ${MAP_WIDTH || 1000} ${MAP_HEIGHT || 640}`}
                role="img"
                aria-label="Peta simulasi FLOWSAFE"
                className="block h-auto w-full"
            >
                <defs>
                    <pattern id="map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" strokeWidth="1" />
                    </pattern>
                    <filter id="map-shadow" x="-50%" y="-50%" width="200%" height="200%">
                        <feDropShadow dx="0" dy="1" stdDeviation="2" floodOpacity="0.2" />
                    </filter>
                </defs>

                <rect width={MAP_WIDTH || 1000} height={MAP_HEIGHT || 640} fill="#f1f5f9" />
                <rect width={MAP_WIDTH || 1000} height={MAP_HEIGHT || 640} fill="url(#map-grid)" />

                {/* Zona risiko */}
                {showRiskZones && (RISK_ZONES ?? []).map((zone) => {
                    const status = severity(zoneStatuses[zone.id] ?? zone.level);
                    const color = COLORS[status];
                    const selected = selectedId === zone.id;

                    return (
                        <Selectable
                            key={zone.id}
                            onClick={() => select('Zona risiko', zone.id, zone, status)}
                        >
                            <polygon
                                points={pointString(zone.points)}
                                fill={color}
                                fillOpacity={status === 'NORMAL' ? 0.07 : 0.16}
                                stroke={color}
                                strokeWidth={selected ? 4 : 1.8}
                                strokeDasharray="7 4"
                            />
                            <text
                                x={zone.points?.[0]?.x ?? 0}
                                y={(zone.points?.[0]?.y ?? 0) - 7}
                                style={{ ...labelStyle, fill: color }}
                            >
                                {zone.name}
                            </text>
                        </Selectable>
                    );
                })}

                {/* Permukiman */}
                {showSettlements && (SETTLEMENTS ?? []).map((settlement) => {
                    const status = severity(settlementStatuses[settlement.id] ?? 'NORMAL');
                    const color = COLORS[status];
                    const selected = selectedId === settlement.id;

                    return (
                        <Selectable
                            key={settlement.id}
                            onClick={() => select('Permukiman', settlement.id, settlement, status)}
                        >
                            <polygon
                                points={pointString(settlement.points)}
                                fill="#facc15"
                                fillOpacity="0.15"
                                stroke={selected ? color : '#ca8a04'}
                                strokeWidth={selected ? 4 : 2}
                            />
                            <text
                                x={settlement.points?.[0]?.x ?? 0}
                                y={(settlement.points?.[0]?.y ?? 0) + 15}
                                style={labelStyle}
                            >
                                {settlement.name}
                            </text>
                            <circle
                                cx={settlement.points?.[0]?.x ?? 0}
                                cy={(settlement.points?.[0]?.y ?? 0) + 25}
                                r="4"
                                fill={color}
                            />
                        </Selectable>
                    );
                })}

                {/* Jalan */}
                {showRoads && (ROADS ?? []).map((road) => (
                    <Selectable
                        key={road.id}
                        onClick={() => select('Jalan', road.id, road, road.status ?? 'NORMAL')}
                    >
                        <polyline
                            points={pointString(road.points)}
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        <polyline
                            points={pointString(road.points)}
                            fill="none"
                            stroke={road.type === 'bridge' ? '#64748b' : '#94a3b8'}
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </Selectable>
                ))}

                {/* Sungai */}
                <path
                    d={riverPath(riverPoints)}
                    fill="none"
                    stroke="#7dd3fc"
                    strokeWidth="30"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <path
                    d={riverPath(riverPoints)}
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="19"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <path
                    d={riverPath(riverPoints)}
                    fill="none"
                    stroke="#bae6fd"
                    strokeWidth="2"
                    strokeDasharray="8 10"
                />

                {/* Jalur evakuasi */}
                {showRoutes && evacuationRoutes
                    .filter((route) => route.visible && Array.isArray(route.path) && route.path.length > 0)
                    .map((route) => {
                        const points = route.path
                            .map((nodeId) => nodeById[nodeId])
                            .filter(Boolean);

                        if (!points.length) return null;

                        return (
                            <g key={route.id ?? route.settlementId}>
                                <polyline
                                    points={pointString(points)}
                                    fill="none"
                                    stroke="#ffffff"
                                    strokeWidth="10"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                <polyline
                                    points={pointString(points)}
                                    fill="none"
                                    stroke="#16a34a"
                                    strokeWidth="5"
                                    strokeDasharray="10 5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </g>
                        );
                    })}

                {/* Jembatan */}
                {showBridges && (BRIDGES ?? []).map((bridge) => (
                    <Selectable
                        key={bridge.id}
                        onClick={() => select('Jembatan', bridge.id, bridge)}
                    >
                        <rect
                            x={bridge.x - 9}
                            y={bridge.y - 5}
                            width="18"
                            height="10"
                            rx="2"
                            fill="#475569"
                            stroke="#ffffff"
                            strokeWidth="2"
                        />
                        <text x={bridge.x + 12} y={bridge.y - 8} style={labelStyle}>
                            {bridge.name ?? bridge.id}
                        </text>
                    </Selectable>
                ))}

                {/* Titik evakuasi */}
                {showEvacuationPoints && (EVACUATION_POINTS ?? []).map((point) => (
                    <Selectable
                        key={point.id}
                        onClick={() => select('Titik evakuasi', point.id, point)}
                    >
                        <circle cx={point.x} cy={point.y} r="11" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                        <path
                            d={`M ${point.x - 5} ${point.y} L ${point.x - 1} ${point.y + 4} L ${point.x + 6} ${point.y - 5}`}
                            fill="none"
                            stroke="#15803d"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        <text x={point.x + 13} y={point.y + 4} style={labelStyle}>
                            {point.name ?? point.id}
                        </text>
                    </Selectable>
                ))}

                {/* Pos pemantauan */}
                {showPosts && (MONITORING_POSTS ?? []).map((post) => (
                    <Selectable
                        key={post.id}
                        onClick={() => select('Pos pemantauan', post.id, post)}
                    >
                        <rect x={post.x - 8} y={post.y - 8} width="16" height="16" rx="3" fill="#7c3aed" stroke="#ffffff" strokeWidth="2" />
                        <text x={post.x + 12} y={post.y + 4} style={labelStyle}>{post.name}</text>
                    </Selectable>
                ))}

                {/* Sirene */}
                {showSirens && (SIRENS ?? []).map((siren) => {
                    const active = activeSirenIds.includes(siren.id);
                    const selected = selectedId === siren.id;

                    return (
                        <Selectable
                            key={siren.id}
                            onClick={() => select('Sirene', siren.id, siren, active ? 'AKTIF' : 'NONAKTIF', active)}
                        >
                            {active && (
                                <circle cx={siren.x} cy={siren.y} r="15" fill="#ef4444" fillOpacity="0.18" />
                            )}
                            <circle
                                cx={siren.x}
                                cy={siren.y}
                                r="8"
                                fill={active ? '#dc2626' : '#94a3b8'}
                                stroke={selected ? '#0f172a' : '#ffffff'}
                                strokeWidth={selected ? 4 : 2}
                            />
                            <path
                                d={`M ${siren.x - 4} ${siren.y - 2} L ${siren.x + 4} ${siren.y - 2} L ${siren.x + 6} ${siren.y + 4} L ${siren.x - 6} ${siren.y + 4} Z`}
                                fill="#ffffff"
                            />
                            <text x={siren.x + 11} y={siren.y + 4} style={labelStyle}>{siren.id}</text>
                        </Selectable>
                    );
                })}

                {/* Sensor sungai */}
                {showStations && (STATION_LOCATIONS ?? []).map((station) => {
                    const status = severity(stationStatuses[station.id] ?? 'NORMAL');
                    const color = COLORS[status];
                    const selected = selectedId === station.id;

                    return (
                        <Selectable
                            key={station.id}
                            onClick={() => select('Sensor', station.id, station, status)}
                        >
                            <circle
                                cx={station.x}
                                cy={station.y}
                                r={selected ? 13 : 10}
                                fill={color}
                                stroke="#ffffff"
                                strokeWidth="3"
                                filter="url(#map-shadow)"
                            />
                            <circle cx={station.x} cy={station.y} r="3" fill="#ffffff" />
                            <text
                                x={station.x}
                                y={station.y - 17}
                                textAnchor="middle"
                                style={labelStyle}
                            >
                                {station.code ?? station.id}
                            </text>
                        </Selectable>
                    );
                })}

                <text x="18" y="28" fontSize="12" fontWeight="800" fill="#64748b">
                    FLOWSAFE • SIMULATED RIVER NETWORK
                </text>
                <text x="18" y={(MAP_HEIGHT || 640) - 15} fontSize="10" fill="#64748b">
                    Seluruh lokasi dan jalur pada peta merupakan data simulasi
                </text>
            </svg>
        </div>
    );
}
