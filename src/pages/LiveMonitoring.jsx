
import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useSim } from "../contexts/SimContext";

import FictionalMap from "../components/map/FictionalMap";
import MapLegend from "../components/map/MapLegend";
import MapInfoPanel from "../components/map/MapInfoPanel";

import {
  SIRENS,
  SETTLEMENTS,
  MONITORING_POSTS,
  RISK_ZONES,
  EVACUATION_POINTS,
} from "../data/mapData";

import {
  computeZoneRisks,
  computeSettlementStatus,
  computeRoadSafety,
  computeEvacuationRoutes,
  buildMapNarrative,
  buildRegionHierarchyTree,
  searchRegionHierarchy,
} from "../services/mapEngine";

const COLORS = {
  normal: "#16a34a",
  warning: "#eab308",
  alert: "#f97316",
  danger: "#dc2626",
  blue: "#2563eb",
  gray: "#64748b",
};

function normalizeStatus(value) {
  if (value === undefined || value === null) return "NORMAL";

  const status = String(value).trim().toUpperCase();

  if (
    ["D", "BAHAYA", "DANGER", "ALERT", "HIGH", "4", "4.0"].includes(status)
  ) {
    return "BAHAYA";
  }

  if (
    ["C", "SIAGA", "WARNING", "MEDIUM", "3", "3.0"].includes(status)
  ) {
    return "SIAGA";
  }

  if (
    ["B", "WASPADA", "CAUTION", "MODERATE", "2", "2.0"].includes(status)
  ) {
    return "WASPADA";
  }

  return "NORMAL";
}

function getSeverity(status) {
  if (status === "BAHAYA") return 3;
  if (status === "SIAGA") return 2;
  if (status === "WASPADA") return 1;
  return 0;
}

function getStatusColor(status) {
  if (status === "BAHAYA") return COLORS.danger;
  if (status === "SIAGA") return COLORS.alert;
  if (status === "WASPADA") return COLORS.warning;
  return COLORS.normal;
}

function getStatusLabel(status) {
  return normalizeStatus(status);
}

function StatCard({ title, value, subtitle, color }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="text-xs font-medium text-slate-500">
        {title}
      </div>

      <div
        className="mt-2 text-2xl font-bold"
        style={{ color: color || "#0f172a" }}
      >
        {value}
      </div>

      {subtitle && (
        <div className="mt-1 text-xs text-slate-500">
          {subtitle}
        </div>
      )}
    </div>
  );
}

function LayerToggle({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="accent-blue-600"
      />
      {label}
    </label>
  );
}

export default function LiveMonitoring() {
  const { state: s } = useSim();

  const [showSensors, setShowSensors] = useState(true);
  const [showSirens, setShowSirens] = useState(true);
  const [showPosts, setShowPosts] = useState(true);
  const [showSettlements, setShowSettlements] = useState(true);
  const [showRisk, setShowRisk] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showBridges, setShowBridges] = useState(true);
  const [showEvacuationPoints, setShowEvacuationPoints] = useState(true);

  const [selectedMapItem, setSelectedMapItem] = useState(null);
  const [hierarchyQuery, setHierarchyQuery] = useState("");

  const stations = Array.isArray(s?.stations) ? s.stations : [];
  const history = Array.isArray(s?.history) ? s.history : [];

  const sirenActive = Boolean(s?.siren?.active);

  // Status wilayah dari engine simulasi.
  const regionStatus = normalizeStatus(s?.region?.level);
  const severity = getSeverity(regionStatus);
  const statusColor = getStatusColor(regionStatus);

  // Sensor online dan offline.
  const activeStations = stations.filter(
    (station) => station?.online
  );

  const offlineStations = stations.filter(
    (station) => !station?.online
  );

  const stationRiskCount = stations.filter((station) => {
    const status = normalizeStatus(
      station?.risk ?? station?.level ?? station?.status
    );

    return getSeverity(status) >= 2;
  }).length;

  // Perhitungan risiko zona berdasarkan data sensor.
  const zoneRisks = useMemo(() => {
    return computeZoneRisks(
      stations,
      s?.thresholds
    );
  }, [stations, s?.thresholds]);

  // Status permukiman berdasarkan zona risiko.
  const settlementStatuses = useMemo(() => {
    return computeSettlementStatus(zoneRisks);
  }, [zoneRisks]);

  // Status keamanan setiap ruas jalan.
  const roadSafety = useMemo(() => {
    return computeRoadSafety(zoneRisks);
  }, [zoneRisks]);

  // Rute evakuasi dihitung berdasarkan kondisi jalan.
  const evacuationRoutes = useMemo(() => {
    return computeEvacuationRoutes(
      zoneRisks,
      roadSafety
    );
  }, [zoneRisks, roadSafety]);

  // Narasi ringkas kondisi peta.
  const mapNarrative = useMemo(() => {
    return buildMapNarrative(
      zoneRisks,
      settlementStatuses,
      roadSafety,
      evacuationRoutes
    );
  }, [
    zoneRisks,
    settlementStatuses,
    roadSafety,
    evacuationRoutes,
  ]);

  // Status sensor untuk komponen peta, menggunakan ID S01-S08.
  const stationStatuses = useMemo(() => {
    return Object.fromEntries(
      stations.map((station) => [
        station.id,
        station?.online
          ? normalizeStatus(station?.risk ?? station?.level ?? station?.status)
          : "UNKNOWN",
      ])
    );
  }, [stations]);

  // Status zona berdasarkan ID zona.
  const zoneStatuses = useMemo(() => {
    return Object.fromEntries(
      zoneRisks.map((zone) => [
        zone.id,
        normalizeStatus(zone.status ?? zone.level),
      ])
    );
  }, [zoneRisks]);

  // Status permukiman berdasarkan ID K01-K05.
  const settlementStatusMap = useMemo(() => {
    return Object.fromEntries(
      settlementStatuses.map((settlement) => [
        settlement.id,
        normalizeStatus(settlement.status),
      ])
    );
  }, [settlementStatuses]);

  // Engine saat ini mempunyai satu kontrol sirene global.
  // Semua titik sirene hanya merefleksikan status global tersebut.
  const activeSirenIds = useMemo(() => {
    return sirenActive
      ? SIRENS.map((siren) => siren.id)
      : [];
  }, [sirenActive]);

  // Hierarki wilayah (Tree) dan penelusuran rekursif.
  const hierarchyResult = useMemo(() => {
    const tree = buildRegionHierarchyTree(
      zoneRisks,
      settlementStatuses,
      activeSirenIds
    );
    return searchRegionHierarchy(tree, hierarchyQuery);
  }, [zoneRisks, settlementStatuses, activeSirenIds, hierarchyQuery]);

  // Grafik mengambil seluruh data S01-S08.
  // Nilai null diabaikan agar sensor offline tidak dianggap nol.
  const chartData = useMemo(() => {
    const stationIds = Array.from(
      { length: 8 },
      (_, index) => `S${String(index + 1).padStart(2, "0")}`
    );

    const getMaximum = (item, prefix = "") => {
      const values = stationIds
        .map((id) => item?.[`${prefix}${id}`])
        .filter(
          (value) =>
            value !== null &&
            value !== undefined &&
            Number.isFinite(Number(value))
        )
        .map(Number);

      return values.length ? Math.max(...values) : null;
    };

    return history.slice(-12).map((item, index) => ({
      name: item?.t ?? `Data ${index + 1}`,
      rain: getMaximum(item, "r"),
      level: getMaximum(item),
    }));
  }, [history]);

  const activeZoneCount = zoneRisks.filter(
    (zone) => normalizeStatus(zone.status ?? zone.level) !== "NORMAL"
  ).length;

  const affectedSettlementCount = settlementStatuses.filter(
    (settlement) => normalizeStatus(settlement.status) !== "NORMAL"
  ).length;

  const visibleRoutes = evacuationRoutes.filter(
    (route) => route.visible && Array.isArray(route.path) && route.path.length > 0
  );

  const closedRoadCount = roadSafety.filter(
    (road) => road.status === "CLOSED"
  ).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Live Monitoring
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Pemantauan kondisi sungai, risiko banjir, dan simulasi respons evakuasi
          </p>
        </div>

        <div
          className="inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-sm font-bold"
          style={{
            backgroundColor: `${statusColor}18`,
            color: statusColor,
            border: `1px solid ${statusColor}50`,
          }}
        >
          <span
            className="h-2.5 w-2.5 animate-pulse rounded-full"
            style={{ backgroundColor: statusColor }}
          />
          STATUS {getStatusLabel(regionStatus)}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          title="Sensor Online"
          value={`${activeStations.length}/${stations.length}`}
          subtitle={`${offlineStations.length} sensor offline`}
          color={COLORS.blue}
        />

        <StatCard
          title="Sensor Risiko Tinggi"
          value={stationRiskCount}
          subtitle="Status Siaga atau Bahaya"
          color={stationRiskCount > 0 ? COLORS.danger : COLORS.normal}
        />

        <StatCard
          title="Zona Risiko Aktif"
          value={`${activeZoneCount}/${RISK_ZONES.length}`}
          subtitle="Berdasarkan perhitungan engine"
          color={activeZoneCount > 0 ? statusColor : COLORS.normal}
        />

        <StatCard
          title="Sirene"
          value={sirenActive ? "AKTIF" : "STANDBY"}
          subtitle="Status kontrol sirene global"
          color={sirenActive ? COLORS.danger : COLORS.normal}
        />
      </div>

      {/* Map */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 md:flex-row md:items-center">
          <div>
            <h2 className="font-semibold text-slate-900">
              Peta Risiko dan Evakuasi
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Peta SVG fiktif FLOWSAFE · Data simulasi
            </p>
          </div>

          <div
            className="rounded-lg px-3 py-2 text-xs font-semibold"
            style={{
              backgroundColor: `${statusColor}15`,
              color: statusColor,
            }}
          >
            {visibleRoutes.length > 0
              ? `${visibleRoutes.length} jalur evakuasi ditampilkan`
              : "Jalur evakuasi belum ditampilkan"}
          </div>
        </div>

        {/* Layer controls */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-slate-200 bg-slate-50 p-4">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Layer Peta
          </span>

          <LayerToggle
            label="Sensor"
            checked={showSensors}
            onChange={setShowSensors}
          />

          <LayerToggle
            label="Sirene"
            checked={showSirens}
            onChange={setShowSirens}
          />

          <LayerToggle
            label="Pos pemantauan"
            checked={showPosts}
            onChange={setShowPosts}
          />

          <LayerToggle
            label="Permukiman"
            checked={showSettlements}
            onChange={setShowSettlements}
          />

          <LayerToggle
            label="Zona risiko"
            checked={showRisk}
            onChange={setShowRisk}
          />

          <LayerToggle
            label="Jalur evakuasi"
            checked={showRoutes}
            onChange={setShowRoutes}
          />

          <LayerToggle
            label="Jembatan"
            checked={showBridges}
            onChange={setShowBridges}
          />

          <LayerToggle
            label="Titik evakuasi"
            checked={showEvacuationPoints}
            onChange={setShowEvacuationPoints}
          />
        </div>

        {/* Fictional SVG map */}
        <div className="relative bg-slate-100 p-2 md:p-4">
          <FictionalMap
            stationStatuses={stationStatuses}
            activeSirenIds={activeSirenIds}
            zoneStatuses={zoneStatuses}
            settlementStatuses={settlementStatusMap}
            evacuationRoutes={evacuationRoutes}
            showRiskZones={showRisk}
            showRoads={true}
            showRoutes={showRoutes}
            showStations={showSensors}
            showSirens={showSirens}
            showPosts={showPosts}
            showSettlements={showSettlements}
            showBridges={showBridges}
            showEvacuationPoints={showEvacuationPoints}
            selectedId={selectedMapItem?.id ?? null}
            onSelect={setSelectedMapItem}
            className="w-full"
          />

          {selectedMapItem && (
            <div className="mt-3">
              <MapInfoPanel
                selected={selectedMapItem}
                onClose={() => setSelectedMapItem(null)}
              />
            </div>
          )}
        </div>

        {/* Map legend */}
        <div className="border-t border-slate-200 p-4">
          <MapLegend />
        </div>
      </div>

      {/* Map analysis */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="font-semibold text-slate-900">
            Analisis Kondisi Wilayah
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Ringkasan hasil perhitungan risiko peta
          </p>

          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Permukiman terdampak</span>
              <strong className="text-slate-900">
                {affectedSettlementCount}/{SETTLEMENTS.length}
              </strong>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Jalan tertutup</span>
              <strong className="text-slate-900">
                {closedRoadCount}
              </strong>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Rute evakuasi tersedia</span>
              <strong className="text-slate-900">
                {evacuationRoutes.filter(
                  (route) => route.status !== "NO_ROUTE"
                ).length}
              </strong>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Rute ditampilkan</span>
              <strong className="text-slate-900">
                {visibleRoutes.length}
              </strong>
            </div>
          </div>

          <div className="mt-4 rounded-lg bg-slate-50 p-3">
            <p className="text-sm font-semibold text-slate-800">
              {mapNarrative?.title ?? "Analisis Peta"}
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {mapNarrative?.message ??
                "Menunggu data simulasi untuk melakukan analisis wilayah."}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="font-semibold text-slate-900">
            Status Permukiman
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Kondisi setiap area berdasarkan zona risiko
          </p>

          <div className="mt-4 space-y-3">
            {settlementStatuses.map((settlement) => {
              const status = normalizeStatus(settlement.status);
              const color = getStatusColor(status);

              return (
                <div
                  key={settlement.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {settlement.name}
                    </p>

                    <p className="text-xs text-slate-500">
                      {settlement.id}
                    </p>
                  </div>

                  <span
                    className="shrink-0 rounded-full px-3 py-1 text-xs font-bold"
                    style={{
                      color,
                      backgroundColor: `${color}18`,
                    }}
                  >
                    {status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Hierarki wilayah (Tree & Rekursif) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <h3 className="font-semibold text-slate-900">
              Penelusuran Hierarki Wilayah
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Struktur Tree (Wilayah → Zona → Permukiman → Sirene) · {hierarchyResult.totalNodes} node, {hierarchyResult.leaves.length} titik akhir
            </p>
          </div>

          <input
            type="text"
            value={hierarchyQuery}
            onChange={(event) => setHierarchyQuery(event.target.value)}
            placeholder="Cari zona, permukiman, sirene, atau status..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700 md:w-72"
          />
        </div>

        <div className="mt-4 max-h-64 space-y-1.5 overflow-auto pr-1">
          {hierarchyResult.nodes.length === 0 ? (
            <p className="text-xs text-slate-400">
              Tidak ada node hierarki yang cocok.
            </p>
          ) : (
            hierarchyResult.nodes.map((node) => {
              const color = getStatusColor(normalizeStatus(node.status));
              return (
                <div
                  key={`${node.type}-${node.id}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2 text-xs"
                  style={{ marginLeft: `${node.depth * 16}px` }}
                >
                  <div className="min-w-0 truncate">
                    <span className="mr-2 font-semibold text-slate-400">
                      [{node.type}]
                    </span>
                    <span className="font-medium text-slate-800">
                      {node.name}
                    </span>
                    <span className="ml-2 text-slate-400">({node.id})</span>
                  </div>
                  <span
                    className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold"
                    style={{
                      color: node.status === "AKTIF" ? "#dc2626" : color,
                      backgroundColor: `${node.status === "AKTIF" ? "#dc2626" : color}18`,
                    }}
                  >
                    {node.status}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Simulation charts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-4">
            <h3 className="font-semibold text-slate-900">
              Riwayat Curah Hujan
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Nilai maksimum dari sensor S01–S08 pada setiap tick
            </p>
          </div>

          <div className="h-64">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar
                    dataKey="rain"
                    name="Curah hujan maksimum (mm)"
                    fill="#0284c7"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Belum ada data riwayat simulasi.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-4">
            <h3 className="font-semibold text-slate-900">
              Perubahan Tinggi Air
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Nilai maksimum dari sensor S01–S08 pada setiap tick
            </p>
          </div>

          <div className="h-64">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar
                    dataKey="level"
                    name="Tinggi air maksimum"
                    fill="#0f766e"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Belum ada data riwayat simulasi.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Additional map information */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          title="Total Sirene"
          value={SIRENS.length}
          subtitle="Titik sirene pada peta"
          color="#dc2626"
        />

        <StatCard
          title="Pos Pemantauan"
          value={MONITORING_POSTS.length}
          subtitle="Titik pos simulasi"
          color="#7c3aed"
        />

        <StatCard
          title="Titik Evakuasi"
          value={EVACUATION_POINTS.length}
          subtitle="Lokasi tujuan simulasi"
          color="#059669"
        />

        <StatCard
          title="Zona Risiko"
          value={RISK_ZONES.length}
          subtitle="Zona pada peta fiktif"
          color="#ea580c"
        />
      </div>

      {/* Disclaimer */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
        <strong>PERINGATAN SIMULASI:</strong> Peta FLOWSAFE merupakan
        representasi wilayah fiktif. Data sensor, zona risiko, permukiman,
        sirene, jalan, dan rute evakuasi merupakan data demonstrasi sistem,
        bukan informasi kondisi lapangan. Rute pada peta tidak boleh
        digunakan sebagai arahan evakuasi nyata. Ikuti arahan petugas
        dan informasi resmi kebencanaan.
      </div>
    </div>
  );
}