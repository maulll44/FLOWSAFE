
import {
  Radio,
  Siren,
  Droplets,
  CloudRain,
  Gauge,
  Route as RouteIcon,
  AlertTriangle,
  Clock3,
  Wifi,
  WifiOff,
  Activity,
  Database,
  LayoutDashboard,
  ShieldAlert,
  SlidersHorizontal,
  Waves,
  Bell,
  Search,
  X,
  CircleHelp,
  LogOut,
  UserCircle,
  Users,
  MapPin,
  ShieldCheck,
  Info,
  GitBranch,
} from 'lucide-react';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

import { useEffect, useRef, useState } from 'react';
import { NavLink, Navigate, Route, Routes } from 'react-router-dom';

import { format } from 'date-fns';
import { id } from 'date-fns/locale';

import { useSim } from './contexts/SimContext';
import { useAuth } from './contexts/AuthContext';
import { LEVEL_COLOR, ACTION } from './utils/levels';

import Dashboard from './pages/Dashboard';
import LiveMonitoring from './pages/LiveMonitoring';
import RiskAnalysis from './pages/RiskAnalysis';
import DeviceSimulation from './pages/DeviceSimulation';
import BlackBox from './pages/BlackBox';
import Investigation from './pages/Investigation';
import Login from './pages/Login';
import UserManagement from './pages/UserManagement';
import DataStructureLab from './pages/DataStructureLab';

import FictionalMap from './components/map/FictionalMap';
import MapInfoPanel from './components/map/MapInfoPanel';
import MapLegend from './components/map/MapLegend';

import {
  SIRENS,
  RISK_ZONES,
  SETTLEMENTS,
  EVACUATION_POINTS,
  EVACUATION_ROUTES,
} from './data/mapData';

const NAV = [
  ['/', 'Overview', LayoutDashboard],
  ['/monitoring', 'Live monitoring', Activity],
  ['/risk', 'Flood risk', ShieldAlert],
  ['/blackbox', 'Black Box archive', Database],
  ['/investigation', 'Investigation', Search],
  ['/simulation', 'Device lab', SlidersHorizontal],
  ['/structures', 'Data structure lab', GitBranch],
];

const RISK_PALETTE = {
  NORMAL: '#16a34a',
  WASPADA: '#ca8a04',
  SIAGA: '#ea580c',
  BAHAYA: '#dc2626',
};

function LoadingScreen() {
  return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <Waves size={35} color="#577d5d" />
        <h2>FLOWSAFE</h2>
        <p>Memuat sistem dan memeriksa akun...</p>
      </div>
    </div>
  );
}

function AccountError({ message, onLogout }) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo">
            <ShieldAlert size={27} />
          </div>
          <div>
            <h1>FLOWSAFE</h1>
            <p>Account verification</p>
          </div>
        </div>

        <div className="auth-error" role="alert">
          {message}
        </div>

        <button
          className="auth-submit"
          onClick={onLogout}
          type="button"
        >
          Keluar dari akun
        </button>
      </div>
    </div>
  );
}

function CitizenPage({ profile, onLogout }) {
  const { state: s, engine } = useSim();

  const [selectedMapItem, setSelectedMapItem] = useState(null);
  const [reportSettlement, setReportSettlement] = useState('K01');
  const [reportCategory, setReportCategory] = useState('Genangan');
  const [reportDescription, setReportDescription] = useState('');
  const [reportFeedback, setReportFeedback] = useState('');

  // =========================================================
  // DATA UTAMA
  // =========================================================

  const stations = Array.isArray(s.stations) ? s.stations : [];
  const alerts = Array.isArray(s.alerts) ? s.alerts : [];
  const history = Array.isArray(s.history) ? s.history : [];

  const latest = alerts[0];

  // =========================================================
  // STATUS WILAYAH
  // =========================================================

  const regionLevel = String(
    s.region?.level || latest?.level || 'NORMAL'
  ).toUpperCase();

  const color = RISK_PALETTE[regionLevel] || '#64748b';

  const alertColor = latest
    ? LEVEL_COLOR[latest.level] || color
    : color;

  const isEmergency = regionLevel === 'BAHAYA';

  // =========================================================
  // STATUS SENSOR
  // =========================================================

  const onlineStations = stations.filter(
    (station) => station.online === true
  );

  const onlineCount = onlineStations.length;
  const offlineCount = stations.length - onlineCount;

  // Menghitung rata-rata dengan mengabaikan nilai kosong
  // dan nilai yang tidak valid.
  const average = (values) => {
    const valid = values
      .filter(
        (value) =>
          value !== null &&
          value !== undefined &&
          value !== ''
      )
      .map(Number)
      .filter((value) => Number.isFinite(value));

    if (valid.length === 0) return null;

    return (
      valid.reduce((total, value) => total + value, 0) /
      valid.length
    );
  };

  // Format angka agar aman ketika data belum tersedia.
  const formatMetric = (value, decimals = 1) => {
    if (
      value === null ||
      value === undefined ||
      value === '' ||
      !Number.isFinite(Number(value))
    ) {
      return '—';
    }

    return Number(value).toFixed(decimals);
  };

  // Hanya sensor online yang dihitung sebagai pembacaan terkini.
  const averageLevel = average(
    onlineStations.map((station) => station.level)
  );

  const averageRain = average(
    onlineStations.map((station) => station.rain)
  );

  const averageRise = average(
    onlineStations.map((station) => station.rise)
  );

  // =========================================================
  // FUNGSI STATUS DAN WAKTU
  // =========================================================

  const getStationStatus = (station) => {
    if (!station || station.online !== true) {
      return 'OFFLINE';
    }

    return String(station.risk || 'NORMAL').toUpperCase();
  };

  const formatTime = (value) => {
    if (!value) return '-';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return String(value);
    }

    return format(date, 'dd MMM yyyy, HH:mm:ss', {
      locale: id,
    });
  };

  // =========================================================
  // DATA GRAFIK
  // =========================================================

  const chartData = history.map((item) => {
    const levels = stations
      .map((station) => item[station.id])
      .filter(
        (value) =>
          value !== undefined &&
          value !== null &&
          value !== ''
      );

    const rainfall = stations
      .map((station) => item[`r${station.id}`])
      .filter(
        (value) =>
          value !== undefined &&
          value !== null &&
          value !== ''
      );

    return {
      time: item.t || '-',
      waterLevel: average(levels),
      rainfall: average(rainfall),
    };
  });

  // =========================================================
  // STATUS ZONA RISIKO
  // =========================================================

  const zoneStatuses = Object.fromEntries(
    RISK_ZONES.map((zone, index) => [
      zone.id,
      getStationStatus(stations[index]),
    ])
  );

  // =========================================================
  // STATUS PERMUKIMAN
  // =========================================================

  // Pemetaan indikator sensor ke permukiman.
  // Ini merupakan pemetaan simulasi, bukan pengukuran langsung.
  const settlementStationMap = [0, 1, 3, 6, 4];

  const settlementStatuses = Object.fromEntries(
    SETTLEMENTS.map((settlement, index) => [
      settlement.id,
      getStationStatus(
        stations[settlementStationMap[index]]
      ),
    ])
  );

  // =========================================================
  // STATUS SIRENE
  // =========================================================

  // Seluruh sirene mengikuti satu status global simulasi.
  const activeSirenIds = s.siren?.active
    ? SIRENS.map((siren) => siren.id)
    : [];

  // =========================================================
  // JALUR EVAKUASI
  // =========================================================

  // Jalur evakuasi hanya terlihat ketika status BAHAYA.
  const evacuationRoutes = EVACUATION_ROUTES.map((route) => ({
    ...route,
    visible: isEmergency,
  }));

  // =========================================================
  // INTERAKSI PETA
  // =========================================================

  const handleMapSelect = (item) => {
    if (!item) {
      setSelectedMapItem(null);
      return;
    }

    if (item.type === 'Sensor') {
      const runtime = stations.find(
        (station) => station.id === item.id
      );

      setSelectedMapItem({
        ...item,
        data: runtime
          ? { ...item.data, ...runtime }
          : item.data,
      });

      return;
    }

    setSelectedMapItem(item);
  };

  // =========================================================
  // STYLE
  // =========================================================

  const panelStyle = {
    background: '#ffffff',
    border: '1px solid #e2e8e2',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    minWidth: 0,
  };

  const sectionTitle = {
    margin: '0 0 17px',
    color: '#263d2c',
    fontSize: 16,
    fontWeight: 800,
  };

  const metricStyle = {
    background: '#ffffff',
    border: '1px solid #e2e8e2',
    borderRadius: 15,
    padding: 18,
    minWidth: 0,
  };

  const metricLabel = {
    color: '#849087',
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 0.5,
    marginBottom: 12,
  };

  const metricValue = {
    color: '#304b36',
    fontSize: 25,
    fontWeight: 900,
    lineHeight: 1.2,
  };

  // =========================================================
  // KOMPONEN STATUS
  // =========================================================

  const statusBadge = (status) => {
    const value = String(status || 'NORMAL').toUpperCase();

    const badgeColor =
      RISK_PALETTE[value] ||
      (value === 'AKTIF' ? '#dc2626' : '#64748b');

    return {
      display: 'inline-block',
      padding: '5px 10px',
      borderRadius: 30,
      background: `${badgeColor}18`,
      color: badgeColor,
      fontSize: 10,
      fontWeight: 900,
      letterSpacing: 0.4,
    };
  };

  const InfoNotice = ({ children, warning = false }) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        padding: 13,
        borderRadius: 10,
        background: warning ? '#fff7e9' : '#f0f6ef',
        border: `1px solid ${warning ? '#f0dfbd' : '#dcebe0'
          }`,
        color: warning ? '#89652d' : '#426349',
        fontSize: 11,
        lineHeight: 1.7,
      }}
    >
      {warning ? (
        <AlertTriangle
          size={17}
          style={{ flexShrink: 0 }}
        />
      ) : (
        <Info
          size={17}
          style={{ flexShrink: 0 }}
        />
      )}

      <span>{children}</span>
    </div>
  );

  // =========================================================
  // TAMPILAN DASHBOARD WARGA
  // =========================================================

  return (
    <div
      style={{
        minHeight: '100vh',
        padding: '25px 18px 45px',
        background: '#f4f7f2',
        color: '#304b36',
      }}
    >
      <div
        style={{
          maxWidth: 1450,
          margin: '0 auto',
        }}
      >
        {/* HEADER */}

        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 15,
            marginBottom: 22,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div
              style={{
                width: 45,
                height: 45,
                display: 'grid',
                placeItems: 'center',
                background: '#315d3c',
                color: '#fff',
                borderRadius: 13,
              }}
            >
              <Waves size={25} />
            </div>

            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: 23,
                  fontWeight: 900,
                  letterSpacing: 1,
                }}
              >
                FLOWSAFE
              </h1>

              <span
                style={{
                  color: '#849087',
                  fontSize: 11,
                }}
              >
                Flood Early Warning System
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <span
              style={{
                color: '#647568',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              <UserCircle
                size={15}
                style={{
                  verticalAlign: 'middle',
                  marginRight: 5,
                }}
              />

              {profile.full_name || 'Warga'}
            </span>

            <button
              onClick={onLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 15px',
                border: '1px solid #dce6dc',
                borderRadius: 9,
                background: '#fff',
                color: '#547c5a',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <LogOut size={16} />
              Keluar
            </button>
          </div>
        </header>

        {/* HERO */}

        <section
          style={{
            padding: '27px 25px',
            marginBottom: 20,
            borderRadius: 18,
            background:
              'linear-gradient(120deg, #244d32, #477b50)',
            color: '#fff',
          }}
        >
          <div
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 1,
              opacity: 0.8,
              marginBottom: 9,
            }}
          >
            DASHBOARD INFORMASI PUBLIK
          </div>

          <h2
            style={{
              margin: '0 0 9px',
              fontSize: 25,
            }}
          >
            Selamat datang, {profile.full_name || 'Warga'}!
          </h2>

          <p
            style={{
              margin: 0,
              maxWidth: 700,
              fontSize: 13,
              lineHeight: 1.7,
              opacity: 0.9,
            }}
          >
            Dapatkan informasi pemantauan sungai, kondisi sensor,
            tingkat risiko wilayah, peringatan banjir, dan referensi
            evakuasi melalui dashboard publik FLOWSAFE.
          </p>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              flexWrap: 'wrap',
              marginTop: 17,
              fontSize: 11,
              fontWeight: 800,
            }}
          >
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: '50%',
                background: s.running ? '#86efac' : '#fbbf24',
              }}
            />

            {s.running
              ? 'MESIN SIMULASI AKTIF'
              : 'MESIN SIMULASI BERHENTI'}

            <span
              style={{
                marginLeft: 5,
                padding: '4px 8px',
                background: '#ffffff22',
                borderRadius: 20,
              }}
            >
              DATA SIMULASI
            </span>
          </div>
        </section>

        {/* STATUS UTAMA */}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 13,
            marginBottom: 20,
          }}
        >
          <div style={metricStyle}>
            <div style={metricLabel}>STATUS WILAYAH</div>

            <div
              style={{
                ...metricValue,
                color,
                fontSize: 21,
              }}
            >
              {regionLevel}
            </div>

            <p
              style={{
                color: '#849087',
                fontSize: 11,
                marginBottom: 0,
              }}
            >
              Tingkat risiko dari simulasi
            </p>
          </div>

          <div style={metricStyle}>
            <div style={metricLabel}>TINGGI AIR RATA-RATA</div>

            <div style={metricValue}>
              {formatMetric(averageLevel)}
              <span style={{ fontSize: 13 }}> cm</span>
            </div>

            <p
              style={{
                color: '#849087',
                fontSize: 11,
                marginBottom: 0,
              }}
            >
              Berdasarkan sensor online
            </p>
          </div>

          <div style={metricStyle}>
            <div style={metricLabel}>CURAH HUJAN RATA-RATA</div>

            <div style={metricValue}>
              {formatMetric(averageRain)}
              <span style={{ fontSize: 13 }}> mm/jam</span>
            </div>

            <p
              style={{
                color: '#849087',
                fontSize: 11,
                marginBottom: 0,
              }}
            >
              Pembacaan sensor online
            </p>
          </div>

          <div style={metricStyle}>
            <div style={metricLabel}>SENSOR ONLINE</div>

            <div
              style={{
                ...metricValue,
                color:
                  offlineCount === 0 ? '#16a34a' : '#d97706',
              }}
            >
              {onlineCount}/{stations.length}
            </div>

            <p
              style={{
                color: '#849087',
                fontSize: 11,
                marginBottom: 0,
              }}
            >
              {offlineCount} sensor offline
            </p>
          </div>

          <div style={metricStyle}>
            <div style={metricLabel}>STATUS SIRENE</div>

            <div
              style={{
                ...metricValue,
                color: s.siren?.active ? '#dc2626' : '#16a34a',
                fontSize: 21,
              }}
            >
              {s.siren?.active ? 'AKTIF' : 'NONAKTIF'}
            </div>

            <p
              style={{
                color: '#849087',
                fontSize: 11,
                marginBottom: 0,
              }}
            >
              Aktivasi global simulasi
            </p>
          </div>
        </div>

        {/* PANDUAN KESELAMATAN & PERINGATAN WARGA */}
        <section style={panelStyle}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 16,
            }}
          >
            <div>
              <h3 style={sectionTitle}>
                <ShieldCheck
                  size={18}
                  style={{ verticalAlign: 'middle', marginRight: 8 }}
                />
                Panduan Tindakan Warga ({regionLevel})
              </h3>

              <InfoNotice warning={regionLevel === 'SIAGA' || regionLevel === 'BAHAYA'}>
                <strong>Rekomendasi Sistem:</strong>{' '}
                {ACTION[regionLevel] || ACTION.NORMAL}
              </InfoNotice>

              <ul
                style={{
                  margin: '12px 0 0',
                  paddingLeft: 18,
                  fontSize: 12,
                  lineHeight: 1.8,
                  color: '#426349',
                }}
              >
                <li>Simpan dokumen penting &amp; perlengkapan darurat di tempat mudah dijangkau.</li>
                <li>Pantau status sirene permukiman dan ikuti arahan petugas lapangan.</li>
                <li>Gunakan form laporan di atas jika melihat genangan, tanggul rembes, atau jalan tertutup.</li>
                <li>Saat status <strong>BAHAYA</strong>, segera menuju posko evakuasi terdekat pada peta.</li>
              </ul>
            </div>

            <div>
              <h3 style={sectionTitle}>
                <Bell
                  size={18}
                  style={{ verticalAlign: 'middle', marginRight: 8 }}
                />
                Peringatan Terbaru ({alerts.length})
              </h3>

              {alerts.length === 0 ? (
                <div
                  style={{
                    padding: 16,
                    borderRadius: 10,
                    background: '#f8faf8',
                    color: '#849087',
                    fontSize: 12,
                  }}
                >
                  Belum ada peringatan perubahan status wilayah. Kondisi terpantau stabil.
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  {alerts.slice(0, 3).map((alert) => (
                    <div
                      key={alert.id}
                      style={{
                        padding: 12,
                        borderRadius: 10,
                        border: '1px solid #e5ebe4',
                        background: '#fbfdfb',
                        fontSize: 12,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          marginBottom: 4,
                        }}
                      >
                        <span style={statusBadge(alert.level)}>{alert.level}</span>
                        <span style={{ color: '#849087', fontSize: 10 }}>
                          {formatTime(alert.ts)}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, color: '#263d2c' }}>
                        {alert.from} → {alert.level} ({alert.location})
                      </div>
                      <div style={{ color: '#647568', fontSize: 11, marginTop: 2 }}>
                        {alert.desc}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* RINGKASAN KONDISI */}

        {/* LAPORAN WARGA */}
        <section style={panelStyle}>
          <h3 style={sectionTitle}>
            <AlertTriangle
              size={18}
              style={{
                verticalAlign: 'middle',
                marginRight: 8,
              }}
            />
            Kirim Laporan Kondisi Banjir (Simulasi)
          </h3>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!reportDescription.trim()) return;
              const selected = SETTLEMENTS.find((item) => item.id === reportSettlement);
              const created = engine.submitCitizenReport({
                reporter: profile.full_name || 'Warga',
                settlementId: reportSettlement,
                settlementName: selected?.name || reportSettlement,
                category: reportCategory,
                description: reportDescription,
              });
              if (created) {
                setReportDescription('');
                setReportFeedback(`Laporan ${created.id} masuk antrean petugas (Queue FIFO).`);
              }
            }}
            style={{
              display: 'grid',
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 10,
              }}
            >
              <select
                value={reportSettlement}
                onChange={(e) => setReportSettlement(e.target.value)}
                style={{
                  padding: '9px 11px',
                  borderRadius: 9,
                  border: '1px solid #dce4d7',
                  fontSize: 12,
                }}
              >
                {SETTLEMENTS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.id})
                  </option>
                ))}
              </select>

              <select
                value={reportCategory}
                onChange={(e) => setReportCategory(e.target.value)}
                style={{
                  padding: '9px 11px',
                  borderRadius: 9,
                  border: '1px solid #dce4d7',
                  fontSize: 12,
                }}
              >
                <option value="Genangan">Genangan Air</option>
                <option value="Tanggul">Tanggul / Drainase</option>
                <option value="Akses Jalan">Akses Jalan Tertutup</option>
                <option value="Evakuasi">Butuh Bantuan Evakuasi</option>
              </select>
            </div>

            <textarea
              rows={2}
              value={reportDescription}
              onChange={(e) => setReportDescription(e.target.value)}
              placeholder="Tuliskan kondisi terkini di sekitar permukiman Anda..."
              required
              style={{
                padding: '10px 12px',
                borderRadius: 9,
                border: '1px solid #dce4d7',
                fontSize: 12,
                resize: 'vertical',
              }}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="submit"
                style={{
                  padding: '9px 16px',
                  borderRadius: 9,
                  border: 'none',
                  background: '#315d3c',
                  color: '#fff',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Kirim Laporan ke Antrean
              </button>

              {reportFeedback && (
                <span style={{ fontSize: 11, color: '#16a34a', fontWeight: 700 }}>
                  {reportFeedback}
                </span>
              )}
            </div>
          </form>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 12,
              fontSize: 12,
            }}
          >
            <div style={{ padding: 12, borderRadius: 10, background: '#f8faf8' }}>
              <strong>Antrean Menunggu ({s.queuedReportCount || 0})</strong>
              <ul style={{ margin: '8px 0 0', paddingLeft: 16, color: '#647568' }}>
                {(s.queuedReports || []).slice(0, 4).map((r) => (
                  <li key={r.id}>
                    {r.settlementName} — {r.category}: {r.description}
                  </li>
                ))}
                {!s.queuedReports?.length && <li>Belum ada laporan dalam antrean.</li>}
              </ul>
            </div>

            <div style={{ padding: 12, borderRadius: 10, background: '#f8faf8' }}>
              <strong>Sedang Ditangani ({s.activeReportCount || 0})</strong>
              <ul style={{ margin: '8px 0 0', paddingLeft: 16, color: '#647568' }}>
                {(s.activeReports || []).slice(0, 4).map((r) => (
                  <li key={r.id}>
                    {r.settlementName} — {r.category}: {r.description}
                  </li>
                ))}
                {!s.activeReports?.length && <li>Belum ada laporan aktif.</li>}
              </ul>
            </div>
          </div>
        </section>

        <section style={panelStyle}>
          <h3 style={sectionTitle}>
            <Gauge
              size={18}
              style={{
                verticalAlign: 'middle',
                marginRight: 8,
              }}
            />
            Ringkasan Kondisi Wilayah
          </h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(190px, 1fr))',
              gap: 12,
            }}
          >
            <div
              style={{
                padding: 14,
                borderRadius: 11,
                background: '#f8faf8',
              }}
            >
              <div style={metricLabel}>
                RATA-RATA KENAIKAN AIR
              </div>

              <strong style={{ fontSize: 20 }}>
                {formatMetric(averageRise, 2)} cm
              </strong>

              <p
                style={{
                  margin: '5px 0 0',
                  color: '#849087',
                  fontSize: 10,
                }}
              >
                Rata-rata nilai kenaikan dari sensor online.
              </p>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 11,
                background: '#f8faf8',
              }}
            >
              <div style={metricLabel}>KETERSEDIAAN DATA</div>

              <strong style={{ fontSize: 20 }}>
                {stations.length
                  ? `${Math.round(
                    (onlineCount / stations.length) * 100
                  )}%`
                  : '—'}
              </strong>

              <p
                style={{
                  margin: '5px 0 0',
                  color: '#849087',
                  fontSize: 10,
                }}
              >
                Persentase sensor yang berstatus online.
              </p>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 11,
                background: '#f8faf8',
              }}
            >
              <div style={metricLabel}>JUMLAH PERINGATAN</div>

              <strong style={{ fontSize: 20 }}>
                {alerts.length}
              </strong>

              <p
                style={{
                  margin: '5px 0 0',
                  color: '#849087',
                  fontSize: 10,
                }}
              >
                Catatan peringatan yang tersedia di simulasi.
              </p>
            </div>
          </div>

          {offlineCount > 0 && (
            <div style={{ marginTop: 13 }}>
              <InfoNotice warning>
                Terdapat {offlineCount} sensor yang sedang offline.
                Rata-rata kondisi terkini hanya dihitung dari sensor
                yang online. Data dari sensor offline tidak ditampilkan
                sebagai pembacaan terbaru.
              </InfoNotice>
            </div>
          )}
        </section>

        {/* PETA */}

        <section style={panelStyle}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 15,
            }}
          >
            <div>
              <h3 style={sectionTitle}>
                Peta Pemantauan FLOWSAFE
              </h3>

              <p
                style={{
                  margin: '-9px 0 0',
                  color: '#849087',
                  fontSize: 11,
                }}
              >
                Pilih simbol pada peta untuk melihat informasi detail.
              </p>
            </div>

            <span style={statusBadge(regionLevel)}>
              STATUS {regionLevel}
            </span>
          </div>

          <FictionalMap
            stationStatuses={Object.fromEntries(
              stations.map((station) => [
                station.id,
                getStationStatus(station),
              ])
            )}
            activeSirenIds={activeSirenIds}
            zoneStatuses={zoneStatuses}
            settlementStatuses={settlementStatuses}
            evacuationRoutes={evacuationRoutes}
            showRiskZones
            showRoads
            showRoutes={isEmergency}
            showStations
            showSirens
            showPosts
            showSettlements
            showBridges
            showEvacuationPoints
            selectedId={selectedMapItem?.id}
            onSelect={handleMapSelect}
          />

          <MapLegend />

          <div style={{ marginTop: 15 }}>
            <MapInfoPanel
              selected={selectedMapItem}
              onClose={() => setSelectedMapItem(null)}
            />
          </div>

          <div style={{ marginTop: 13 }}>
            <InfoNotice warning>
              Peta ini merupakan peta wilayah fiktif untuk keperluan
              simulasi akademik. Lokasi sensor, permukiman, posko,
              sirene, dan jalur bukan representasi koordinat wilayah nyata.
            </InfoNotice>
          </div>
        </section>

        {/* SENSOR */}

        <section style={panelStyle}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <h3 style={sectionTitle}>
              <Radio
                size={18}
                style={{
                  verticalAlign: 'middle',
                  marginRight: 8,
                }}
              />
              Pemantauan 8 Stasiun Sensor
            </h3>

            <span
              style={{
                color: '#849087',
                fontSize: 11,
              }}
            >
              {stations.length} stasiun terdaftar
            </span>
          </div>

          {stations.length === 0 ? (
            <p style={{ color: '#849087', fontSize: 13 }}>
              Data sensor belum tersedia.
            </p>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 12,
              }}
            >
              {stations.map((station) => {
                const online = station.online === true;
                const status = getStationStatus(station);

                const stationColor =
                  RISK_PALETTE[status] || '#64748b';

                return (
                  <div
                    key={station.id}
                    style={{
                      padding: 15,
                      border: '1px solid #e5ebe4',
                      borderRadius: 12,
                      background: '#fbfdfb',
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                        marginBottom: 13,
                      }}
                    >
                      <strong style={{ fontSize: 13 }}>
                        {station.name || station.id}
                      </strong>

                      <span style={statusBadge(status)}>
                        {status}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 12,
                      }}
                    >
                      <div>
                        <div style={metricLabel}>TINGGI AIR</div>

                        <strong
                          style={{
                            fontSize: 20,
                            color: online
                              ? stationColor
                              : '#94a3b8',
                          }}
                        >
                          {online
                            ? formatMetric(station.level)
                            : '—'}
                        </strong>

                        <span
                          style={{
                            color: '#849087',
                            fontSize: 10,
                          }}
                        >
                          {online ? ' cm' : ''}
                        </span>
                      </div>

                      <div>
                        <div style={metricLabel}>CURAH HUJAN</div>

                        <strong
                          style={{
                            fontSize: 20,
                            color: online
                              ? '#2563eb'
                              : '#94a3b8',
                          }}
                        >
                          {online
                            ? formatMetric(station.rain)
                            : '—'}
                        </strong>

                        <span
                          style={{
                            color: '#849087',
                            fontSize: 10,
                          }}
                        >
                          {online ? ' mm/jam' : ''}
                        </span>
                      </div>

                      <div>
                        <div style={metricLabel}>KENAIKAN AIR</div>

                        <strong
                          style={{
                            fontSize: 15,
                            color: online
                              ? '#475569'
                              : '#94a3b8',
                          }}
                        >
                          {online
                            ? formatMetric(station.rise, 2)
                            : '—'}
                        </strong>

                        <span
                          style={{
                            color: '#849087',
                            fontSize: 10,
                          }}
                        >
                          {online ? ' cm' : ''}
                        </span>
                      </div>

                      <div>
                        <div style={metricLabel}>KONEKSI</div>

                        <strong
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                            color: online
                              ? '#16a34a'
                              : '#dc2626',
                            fontSize: 12,
                          }}
                        >
                          {online ? (
                            <>
                              <Wifi size={14} />
                              ONLINE
                            </>
                          ) : (
                            <>
                              <WifiOff size={14} />
                              OFFLINE
                            </>
                          )}
                        </strong>
                      </div>
                    </div>

                    <div
                      style={{
                        marginTop: 12,
                        paddingTop: 9,
                        borderTop: '1px solid #edf1eb',
                        color: '#94a3a0',
                        fontSize: 10,
                      }}
                    >
                      Pembaruan terakhir:{' '}
                      {formatTime(station.updated)}
                    </div>

                    {!online && (
                      <p
                        style={{
                          margin: '8px 0 0',
                          color: '#b45309',
                          fontSize: 10,
                          lineHeight: 1.5,
                        }}
                      >
                        Sensor tidak terhubung. Pembacaan terkini
                        tidak tersedia.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* GRAFIK */}

        <section style={panelStyle}>
          <h3 style={sectionTitle}>
            <Activity
              size={18}
              style={{
                verticalAlign: 'middle',
                marginRight: 8,
              }}
            />
            Grafik Pemantauan Kondisi Sungai
          </h3>

          <p
            style={{
              marginTop: -9,
              marginBottom: 20,
              color: '#849087',
              fontSize: 11,
            }}
          >
            Perubahan rata-rata tinggi air dan curah hujan berdasarkan
            riwayat simulasi.
          </p>

          {chartData.length === 0 ? (
            <div
              style={{
                padding: 35,
                textAlign: 'center',
                color: '#849087',
                background: '#f8faf8',
                borderRadius: 12,
                fontSize: 12,
              }}
            >
              Belum tersedia riwayat grafik. Data akan muncul setelah
              simulasi berjalan.
            </div>
          ) : (
            <div style={{ width: '100%', height: 310 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 15,
                    left: 0,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e5ebe4"
                  />

                  <XAxis
                    dataKey="time"
                    tick={{
                      fontSize: 10,
                      fill: '#849087',
                    }}
                  />

                  <YAxis
                    yAxisId="water"
                    tick={{
                      fontSize: 10,
                      fill: '#2563eb',
                    }}
                    label={{
                      value: 'Tinggi air (cm)',
                      angle: -90,
                      position: 'insideLeft',
                      style: {
                        fill: '#2563eb',
                        fontSize: 10,
                      },
                    }}
                  />

                  <YAxis
                    yAxisId="rain"
                    orientation="right"
                    tick={{
                      fontSize: 10,
                      fill: '#d97706',
                    }}
                  />

                  <Tooltip />
                  <Legend />

                  <Line
                    yAxisId="water"
                    type="monotone"
                    dataKey="waterLevel"
                    name="Tinggi air rata-rata (cm)"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    dot={false}
                    connectNulls
                  />

                  <Line
                    yAxisId="rain"
                    type="monotone"
                    dataKey="rainfall"
                    name="Curah hujan rata-rata (mm/jam)"
                    stroke="#d97706"
                    strokeWidth={2.5}
                    dot={false}
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          <div style={{ marginTop: 12 }}>
            <InfoNotice>
              Grafik memperlihatkan data historis simulasi, bukan
              prakiraan cuaca atau prediksi banjir aktual.
            </InfoNotice>
          </div>
        </section>

        {/* SIRENE */}

        <section style={panelStyle}>
          <h3 style={sectionTitle}>
            <Siren
              size={18}
              style={{
                verticalAlign: 'middle',
                marginRight: 8,
              }}
            />
            Informasi Sirene Peringatan
          </h3>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 13,
              padding: 16,
              marginBottom: 15,
              borderRadius: 12,
              background: s.siren?.active
                ? '#fef2f2'
                : '#f0fdf4',
              border: `1px solid ${s.siren?.active ? '#fecaca' : '#bbf7d0'
                }`,
            }}
          >
            <div
              style={{
                width: 43,
                height: 43,
                display: 'grid',
                placeItems: 'center',
                borderRadius: 12,
                color: s.siren?.active
                  ? '#dc2626'
                  : '#16a34a',
                background: '#ffffff',
              }}
            >
              <Siren size={23} />
            </div>

            <div>
              <strong
                style={{
                  color: s.siren?.active
                    ? '#dc2626'
                    : '#16a34a',
                  fontSize: 15,
                }}
              >
                {s.siren?.active
                  ? 'SIRENE SIMULASI AKTIF'
                  : 'SIRENE SIMULASI NONAKTIF'}
              </strong>

              <p
                style={{
                  margin: '4px 0 0',
                  color: '#647568',
                  fontSize: 11,
                }}
              >
                {s.siren?.active
                  ? `Aktivasi simulasi: ${formatTime(
                    s.siren.since
                  )}`
                  : 'Belum ada aktivasi sirene pada simulasi saat ini.'}
              </p>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 10,
            }}
          >
            {SIRENS.map((siren) => (
              <div
                key={siren.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: 12,
                  border: '1px solid #e5ebe4',
                  borderRadius: 10,
                }}
              >
                <div>
                  <strong
                    style={{
                      display: 'block',
                      fontSize: 12,
                    }}
                  >
                    {siren.name}
                  </strong>

                  <span
                    style={{
                      color: '#94a3a0',
                      fontSize: 10,
                    }}
                  >
                    {siren.id}
                  </span>
                </div>

                <span
                  style={statusBadge(
                    s.siren?.active ? 'AKTIF' : 'NONAKTIF'
                  )}
                >
                  {s.siren?.active ? 'AKTIF' : 'NONAKTIF'}
                </span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 13 }}>
            <InfoNotice warning>
              Status seluruh titik sirene mengikuti satu status aktivasi
              global simulasi. Dashboard Warga hanya menyediakan informasi,
              bukan kontrol perangkat. Tidak ada sirene fisik yang terhubung.
            </InfoNotice>
          </div>
        </section>

        {/* EVAKUASI */}

        <section style={panelStyle}>
          <h3 style={sectionTitle}>
            <RouteIcon
              size={18}
              style={{
                verticalAlign: 'middle',
                marginRight: 8,
              }}
            />
            Titik dan Jalur Evakuasi
          </h3>

          {regionLevel === 'BAHAYA' ? (
            <>
              <div
                style={{
                  padding: 14,
                  marginBottom: 15,
                  borderRadius: 10,
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#991b1b',
                  fontSize: 12,
                  lineHeight: 1.7,
                }}
              >
                <strong>PERINGATAN: STATUS BAHAYA</strong>

                <p style={{ margin: '5px 0 0' }}>
                  Jalur evakuasi simulasi ditampilkan karena wilayah
                  mencapai status BAHAYA. Informasi ini bukan navigasi
                  evakuasi nyata. Ikuti arahan petugas dan jalur resmi
                  setempat.
                </p>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns:
                    'repeat(auto-fit, minmax(210px, 1fr))',
                  gap: 12,
                }}
              >
                {EVACUATION_POINTS.map((point) => (
                  <div
                    key={point.id}
                    style={{
                      padding: 15,
                      border: '1px solid #dcebe0',
                      background: '#f7fcf8',
                      borderRadius: 12,
                    }}
                  >
                    <MapPin size={19} color="#16a34a" />

                    <strong
                      style={{
                        display: 'block',
                        marginTop: 8,
                        fontSize: 13,
                      }}
                    >
                      {point.name}
                    </strong>

                    <span
                      style={{
                        display: 'block',
                        marginTop: 4,
                        color: '#849087',
                        fontSize: 10,
                      }}
                    >
                      {point.id} · Titik evakuasi simulasi
                    </span>
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: 15,
                  display: 'grid',
                  gridTemplateColumns:
                    'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 10,
                }}
              >
                {EVACUATION_ROUTES.map((route) => (
                  <div
                    key={route.id}
                    style={{
                      padding: 13,
                      border: '1px solid #fecaca',
                      borderRadius: 10,
                      background: '#fffafa',
                    }}
                  >
                    <strong style={{ fontSize: 12 }}>
                      {route.name}
                    </strong>

                    <p
                      style={{
                        margin: '5px 0 0',
                        color: '#849087',
                        fontSize: 10,
                      }}
                    >
                      {route.settlementId} → {route.destination}
                      {route.alternate
                        ? ' · Jalur alternatif'
                        : ''}
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div
              style={{
                padding: 20,
                borderRadius: 12,
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                textAlign: 'center',
              }}
            >
              <ShieldCheck size={30} color="#16a34a" />

              <strong
                style={{
                  display: 'block',
                  marginTop: 9,
                  color: '#166534',
                  fontSize: 14,
                }}
              >
                Jalur evakuasi belum diaktifkan
              </strong>

              <p
                style={{
                  margin: '7px 0 0',
                  color: '#647568',
                  fontSize: 11,
                  lineHeight: 1.7,
                }}
              >
                Status wilayah saat ini {regionLevel}. Petunjuk jalur
                evakuasi simulasi baru ditampilkan ketika status
                mencapai BAHAYA. Tetap pantau informasi resmi dan
                arahan petugas.
              </p>
            </div>
          )}

          <div
            style={{
              marginTop: 14,
              padding: 12,
              borderRadius: 9,
              background: '#fff7e9',
              color: '#89652d',
              fontSize: 11,
              lineHeight: 1.7,
            }}
          >
            <strong>Catatan keselamatan:</strong> Semua titik dan jalur
            di dashboard merupakan data simulasi. Jangan menggunakannya
            sebagai petunjuk navigasi evakuasi nyata.
          </div>
        </section>

        {/* PUSAT INFORMASI PERINGATAN */}

        <section style={panelStyle}>
          <h3 style={sectionTitle}>
            <Bell
              size={18}
              style={{
                verticalAlign: 'middle',
                marginRight: 8,
              }}
            />
            Pusat Informasi dan Peringatan Banjir
          </h3>

          <p
            style={{
              marginTop: -8,
              color: '#849087',
              fontSize: 11,
              lineHeight: 1.7,
            }}
          >
            Kenali arti setiap tingkat risiko dan langkah kesiapsiagaan
            berdasarkan indikator simulasi FLOWSAFE.
          </p>

          {/* STATUS SAAT INI */}

          <div
            style={{
              padding: 18,
              marginBottom: 18,
              borderRadius: 12,
              background: `${color}10`,
              border: `1px solid ${color}55`,
            }}
          >
            <div
              style={{
                color: '#849087',
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: 0.6,
              }}
            >
              STATUS WILAYAH SAAT INI
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                marginTop: 9,
              }}
            >
              <strong
                style={{
                  color,
                  fontSize: 25,
                  fontWeight: 900,
                }}
              >
                {regionLevel}
              </strong>

              <span
                style={{
                  ...statusBadge(regionLevel),
                  fontSize: 11,
                }}
              >
                INDIKATOR SIMULASI
              </span>
            </div>

            <p
              style={{
                margin: '9px 0 0',
                color: '#647568',
                fontSize: 12,
                lineHeight: 1.7,
              }}
            >
              {regionLevel === 'NORMAL'
                ? 'Simulasi menunjukkan kondisi normal. Tetap lakukan pemantauan dan pertahankan kesiapsiagaan.'
                : regionLevel === 'WASPADA'
                  ? 'Simulasi menunjukkan peningkatan kewaspadaan. Perhatikan informasi terbaru dan mulai persiapkan kebutuhan darurat.'
                  : regionLevel === 'SIAGA'
                    ? 'Simulasi menunjukkan tingkat risiko yang lebih tinggi. Tingkatkan kesiapsiagaan dan perhatikan arahan petugas.'
                    : regionLevel === 'BAHAYA'
                      ? 'Simulasi menunjukkan tingkat risiko tertinggi. Prioritaskan keselamatan, pantau instruksi petugas, dan ikuti jalur evakuasi resmi jika diperintahkan.'
                      : 'Status simulasi belum dikenali. Pantau informasi dan arahan dari petugas berwenang.'}
            </p>
          </div>

          {/* ARTI TINGKAT PERINGATAN */}

          <h4
            style={{
              margin: '20px 0 12px',
              color: '#526257',
              fontSize: 13,
            }}
          >
            Mengenal Tingkat Peringatan
          </h4>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 12,
            }}
          >
            {[
              {
                level: 'NORMAL',
                color: '#16a34a',
                title: 'Kondisi Normal',
                description:
                  'Indikator simulasi berada pada tingkat normal.',
                actions: [
                  'Tetap pantau informasi cuaca.',
                  'Kenali lingkungan dan risiko sekitar.',
                  'Siapkan kebutuhan darurat keluarga.',
                ],
              },
              {
                level: 'WASPADA',
                color: '#ca8a04',
                title: 'Peningkatan Kewaspadaan',
                description:
                  'Indikator simulasi menunjukkan peningkatan risiko.',
                actions: [
                  'Pantau pembaruan informasi.',
                  'Periksa kesiapan tas darurat.',
                  'Jauhi area sungai jika kondisi memburuk.',
                ],
              },
              {
                level: 'SIAGA',
                color: '#ea580c',
                title: 'Kesiapsiagaan Tinggi',
                description:
                  'Indikator simulasi menunjukkan risiko yang lebih tinggi.',
                actions: [
                  'Tingkatkan kesiapan keluarga.',
                  'Pastikan jalur evakuasi resmi diketahui.',
                  'Perhatikan arahan petugas setempat.',
                ],
              },
              {
                level: 'BAHAYA',
                color: '#dc2626',
                title: 'Risiko Sangat Tinggi',
                description:
                  'Indikator simulasi mencapai tingkat tertinggi.',
                actions: [
                  'Utamakan keselamatan diri dan keluarga.',
                  'Ikuti instruksi evakuasi dari petugas.',
                  'Hindari sungai dan arus banjir.',
                ],
              },
            ].map((item) => (
              <div
                key={item.level}
                style={{
                  padding: 15,
                  borderRadius: 12,
                  border: `1px solid ${item.color}45`,
                  background:
                    regionLevel === item.level
                      ? `${item.color}12`
                      : '#fbfdfb',
                }}
              >
                <span
                  style={{
                    ...statusBadge(item.level),
                    background: `${item.color}18`,
                    color: item.color,
                  }}
                >
                  {item.level}
                </span>

                <strong
                  style={{
                    display: 'block',
                    marginTop: 11,
                    fontSize: 13,
                    color: '#304b36',
                  }}
                >
                  {item.title}
                </strong>

                <p
                  style={{
                    color: '#849087',
                    fontSize: 11,
                    lineHeight: 1.6,
                    minHeight: 35,
                  }}
                >
                  {item.description}
                </p>

                <div
                  style={{
                    borderTop: '1px solid #e8eee7',
                    paddingTop: 10,
                  }}
                >
                  {item.actions.map((action, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 7,
                        marginBottom: 7,
                        color: '#526257',
                        fontSize: 10,
                        lineHeight: 1.6,
                      }}
                    >
                      <ShieldCheck
                        size={13}
                        color={item.color}
                        style={{
                          flexShrink: 0,
                          marginTop: 2,
                        }}
                      />

                      {action}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* PERINGATAN TERBARU */}

          <h4
            style={{
              margin: '24px 0 12px',
              color: '#526257',
              fontSize: 13,
            }}
          >
            Peringatan Terbaru
          </h4>

          {latest ? (
            <div
              style={{
                padding: 17,
                background: '#fbfdfb',
                border: `1px solid ${alertColor}`,
                borderLeft: `5px solid ${alertColor}`,
                borderRadius: 11,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <strong
                  style={{
                    color: alertColor,
                    fontSize: 15,
                  }}
                >
                  {latest.level || 'INFORMASI'}
                </strong>

                <span
                  style={{
                    color: '#849087',
                    fontSize: 10,
                  }}
                >
                  {formatTime(latest.ts)}
                </span>
              </div>

              <strong
                style={{
                  display: 'block',
                  marginTop: 9,
                  color: '#304b36',
                  fontSize: 13,
                }}
              >
                {latest.location || 'Wilayah simulasi FLOWSAFE'}
              </strong>

              <p
                style={{
                  color: '#526257',
                  fontSize: 12,
                  lineHeight: 1.7,
                }}
              >
                {latest.desc || 'Tidak ada keterangan tambahan.'}
              </p>

              <div
                style={{
                  padding: 12,
                  background: '#f0f6ef',
                  borderRadius: 9,
                  color: '#426349',
                  fontSize: 11,
                  lineHeight: 1.7,
                }}
              >
                <strong>Rekomendasi tindakan simulasi:</strong>

                <p style={{ margin: '5px 0 0' }}>
                  {latest.action ||
                    'Tetap waspada dan ikuti informasi petugas.'}
                </p>
              </div>

              <p
                style={{
                  margin: '10px 0 0',
                  color: '#849087',
                  fontSize: 10,
                }}
              >
                Sumber: {latest.from || 'Data simulasi FLOWSAFE'}
              </p>
            </div>
          ) : (
            <div
              style={{
                padding: 22,
                background: '#f6faf5',
                borderRadius: 11,
                textAlign: 'center',
                color: '#849087',
              }}
            >
              <ShieldCheck size={30} color="#577d5d" />

              <p style={{ fontSize: 12 }}>
                Belum ada peringatan dalam riwayat simulasi.
              </p>
            </div>
          )}

          {/* RIWAYAT PERINGATAN */}

          <h4
            style={{
              margin: '22px 0 12px',
              color: '#526257',
              fontSize: 13,
            }}
          >
            Riwayat Lima Peringatan Terakhir
          </h4>

          {alerts.length === 0 ? (
            <p style={{ color: '#849087', fontSize: 12 }}>
              Belum ada riwayat peringatan.
            </p>
          ) : (
            alerts.slice(0, 5).map((alert, index) => (
              <div
                key={alert.id || index}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                  padding: '12px 0',
                  borderBottom: '1px solid #edf1eb',
                }}
              >
                <div>
                  <strong
                    style={{
                      display: 'block',
                      color:
                        RISK_PALETTE[alert.level] || '#64748b',
                      fontSize: 12,
                    }}
                  >
                    {alert.level || 'INFORMASI'}
                  </strong>

                  <span
                    style={{
                      color: '#849087',
                      fontSize: 10,
                    }}
                  >
                    {alert.location || 'Wilayah simulasi FLOWSAFE'}
                  </span>
                </div>

                <span
                  style={{
                    color: '#849087',
                    fontSize: 10,
                  }}
                >
                  {formatTime(alert.ts)}
                </span>
              </div>
            ))
          )}

          <div
            style={{
              marginTop: 15,
              padding: 13,
              borderRadius: 9,
              background: '#fff7e9',
              color: '#89652d',
              fontSize: 11,
              lineHeight: 1.7,
            }}
          >
            <strong>Penting:</strong> Tingkat peringatan di atas
            merupakan klasifikasi simulasi FLOWSAFE. Bukan penetapan
            status bencana resmi. Keputusan evakuasi dan keselamatan
            harus mengikuti informasi BPBD, BMKG, pemerintah daerah,
            dan petugas berwenang.
          </div>
        </section>

        {/* KONDISI PERMUKIMAN */}

        <section style={panelStyle}>
          <h3 style={sectionTitle}>
            <MapPin
              size={18}
              style={{
                verticalAlign: 'middle',
                marginRight: 8,
              }}
            />
            Informasi Kondisi Permukiman
          </h3>

          <p
            style={{
              marginTop: -8,
              color: '#849087',
              fontSize: 11,
              lineHeight: 1.7,
            }}
          >
            Ringkasan tingkat risiko simulasi untuk area permukiman
            pada peta. Status ini merupakan indikator prototipe,
            bukan hasil pengukuran resmi di setiap permukiman.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(190px, 1fr))',
              gap: 12,
            }}
          >
            {SETTLEMENTS.map((settlement) => {
              const status =
                settlementStatuses[settlement.id] || 'NORMAL';

              const statusColor =
                RISK_PALETTE[status] || '#64748b';

              return (
                <div
                  key={settlement.id}
                  style={{
                    padding: 15,
                    border: '1px solid #e5ebe4',
                    borderRadius: 12,
                    background: '#fbfdfb',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 8,
                    }}
                  >
                    <strong style={{ fontSize: 13 }}>
                      {settlement.name}
                    </strong>

                    <MapPin size={17} color={statusColor} />
                  </div>

                  <div
                    style={{
                      marginTop: 12,
                      ...statusBadge(status),
                    }}
                  >
                    {status}
                  </div>

                  <p
                    style={{
                      margin: '10px 0 0',
                      color: '#849087',
                      fontSize: 10,
                      lineHeight: 1.6,
                    }}
                  >
                    Indikator risiko simulasi wilayah.
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* PANDUAN KESELAMATAN */}

        <section style={panelStyle}>
          <h3 style={sectionTitle}>
            <ShieldCheck
              size={18}
              style={{
                verticalAlign: 'middle',
                marginRight: 8,
              }}
            />
            Pusat Edukasi dan Panduan Keselamatan Banjir
          </h3>

          <p
            style={{
              marginTop: -8,
              color: '#849087',
              fontSize: 11,
              lineHeight: 1.7,
            }}
          >
            Kenali langkah kesiapsiagaan untuk mengurangi risiko
            dan melindungi diri serta keluarga ketika terjadi banjir.
          </p>

          {[
            {
              title: 'SEBELUM BANJIR',
              color: '#2563eb',
              background: '#eff6ff',
              items: [
                'Kenali lingkungan sekitar, lokasi yang lebih tinggi, dan jalur evakuasi resmi.',
                'Simpan dokumen penting dalam wadah kedap air.',
                'Siapkan tas darurat berisi air minum, makanan tahan lama, obat pribadi, senter, baterai, dan pakaian.',
                'Simpan nomor kontak keluarga, petugas, dan layanan darurat setempat.',
                'Pantau informasi cuaca dan peringatan dari instansi resmi.',
                'Pastikan anggota keluarga mengetahui titik berkumpul jika terpisah.',
              ],
            },
            {
              title: 'SAAT BANJIR',
              color: '#dc2626',
              background: '#fef2f2',
              items: [
                'Tetap tenang dan segera ikuti instruksi petugas berwenang.',
                'Jauhi sungai, saluran air, jembatan, dan arus banjir.',
                'Jangan berjalan atau berkendara menerobos genangan maupun arus deras.',
                'Matikan listrik dari sumber utama hanya jika aman dilakukan dan tidak menyentuh area yang tergenang.',
                'Pindah ke tempat yang lebih tinggi melalui jalur evakuasi resmi.',
                'Bantu anak-anak, lansia, penyandang disabilitas, dan orang yang membutuhkan bantuan.',
                'Jangan kembali ke rumah sebelum dinyatakan aman oleh pihak berwenang.',
              ],
            },
            {
              title: 'SETELAH BANJIR',
              color: '#16a34a',
              background: '#f0fdf4',
              items: [
                'Pastikan kondisi lingkungan dinyatakan aman sebelum kembali.',
                'Hindari kabel listrik, instalasi yang rusak, dan bangunan yang berpotensi roboh.',
                'Gunakan air bersih dan hindari mengonsumsi makanan yang terkontaminasi banjir.',
                'Bersihkan rumah dengan perlindungan yang sesuai.',
                'Periksa kondisi anggota keluarga dan cari bantuan medis jika diperlukan.',
                'Laporkan kerusakan atau kondisi berbahaya kepada petugas setempat.',
              ],
            },
          ].map((group) => (
            <div
              key={group.title}
              style={{
                marginTop: 15,
                padding: 16,
                border: `1px solid ${group.color}30`,
                borderRadius: 12,
                background: group.background,
              }}
            >
              <strong
                style={{
                  color: group.color,
                  fontSize: 13,
                  letterSpacing: 0.5,
                }}
              >
                {group.title}
              </strong>

              {group.items.map((item, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    paddingTop: 11,
                    color: '#526257',
                    fontSize: 12,
                    lineHeight: 1.7,
                  }}
                >
                  <ShieldCheck
                    size={15}
                    color={group.color}
                    style={{
                      flexShrink: 0,
                      marginTop: 3,
                    }}
                  />

                  <span>{item}</span>
                </div>
              ))}
            </div>
          ))}
        </section>

        {/* GLOSARIUM */}

        <section style={panelStyle}>
          <h3 style={sectionTitle}>
            <Info
              size={18}
              style={{
                verticalAlign: 'middle',
                marginRight: 8,
              }}
            />
            Mengenal Informasi pada Dashboard
          </h3>

          {[
            [
              'Tinggi air',
              'Nilai ketinggian air yang dibaca oleh sensor simulasi, dinyatakan dalam sentimeter (cm).',
              Droplets,
            ],
            [
              'Curah hujan',
              'Intensitas hujan dalam satuan milimeter per jam (mm/jam) pada data simulasi.',
              CloudRain,
            ],
            [
              'Kenaikan air',
              'Perubahan ketinggian air yang dicatat oleh mesin simulasi.',
              Activity,
            ],
            [
              'Sensor online',
              'Sensor yang berstatus terhubung dan menyediakan pembacaan dalam simulasi.',
              Wifi,
            ],
            [
              'Sensor offline',
              'Sensor yang tidak terhubung. Pembacaan terkini dari sensor tersebut tidak tersedia.',
              WifiOff,
            ],
            [
              'Status wilayah',
              'Kategori tingkat risiko yang dihasilkan oleh mesin penilaian risiko simulasi FLOWSAFE.',
              Gauge,
            ],
            [
              'Riwayat peringatan',
              'Catatan perubahan status dan peringatan yang dihasilkan selama simulasi berjalan.',
              Clock3,
            ],
          ].map(([title, description, Icon]) => (
            <div
              key={title}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                padding: '12px 0',
                borderBottom: '1px solid #edf1eb',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  flexShrink: 0,
                  display: 'grid',
                  placeItems: 'center',
                  background: '#f0f6ef',
                  borderRadius: 9,
                  color: '#577d5d',
                }}
              >
                <Icon size={17} />
              </div>

              <div>
                <strong
                  style={{
                    display: 'block',
                    fontSize: 12,
                    marginBottom: 4,
                  }}
                >
                  {title}
                </strong>

                <p
                  style={{
                    margin: 0,
                    color: '#849087',
                    fontSize: 11,
                    lineHeight: 1.6,
                  }}
                >
                  {description}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* INFORMASI PROTOTIPE */}

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            padding: 15,
            background: '#fff7e9',
            border: '1px solid #f0dfbd',
            borderRadius: 11,
            color: '#89652d',
            fontSize: 11,
            lineHeight: 1.7,
          }}
        >
          <Info size={17} style={{ flexShrink: 0 }} />

          <span>
            <strong>Transparansi sistem:</strong> FLOWSAFE merupakan
            prototipe akademik. Seluruh data sensor, grafik, status
            wilayah, status sirene, peta, peringatan, dan jalur evakuasi
            pada dashboard ini merupakan simulasi. Sistem belum
            terhubung dengan sensor sungai, perangkat sirene fisik,
            layanan prakiraan cuaca, maupun pusat informasi bencana
            resmi. Informasi ini tidak boleh digunakan sebagai satu-satunya
            dasar untuk mengambil keputusan keselamatan atau evakuasi nyata.
            Selalu ikuti arahan petugas dan sumber resmi pemerintah.
          </span>
        </div>

        <footer
          style={{
            marginTop: 22,
            textAlign: 'center',
            color: '#94a3a0',
            fontSize: 10,
          }}
        >
          FLOWSAFE · Flood Early Warning System · Public Information Dashboard
        </footer>
      </div>
    </div>
  );
}

// =============================================================
// WORKSPACE ADMIN DAN PETUGAS
// =============================================================

function Workspace({ profile, role, onLogout }) {
  const { state: s } = useSim();

  const [now, setNow] = useState(new Date());
  const [toast, setToast] = useState(null);

  const alerts = Array.isArray(s.alerts) ? s.alerts : [];

  const last = useRef(alerts[0]?.id);

  const visibleNav =
    role === 'admin'
      ? [...NAV, ['/users', 'Manajemen pengguna', Users]]
      : NAV;

  // Perbarui jam setiap satu detik.
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Tampilkan notifikasi ketika ada peringatan baru.
  useEffect(() => {
    const alert = alerts[0];

    if (!alert || alert.id === last.current) {
      return;
    }

    last.current = alert.id;
    setToast(alert);

    const timer = setTimeout(() => {
      setToast(null);
    }, 9000);

    return () => clearTimeout(timer);
  }, [alerts]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <Waves size={22} />
          </span>

          <div>
            <div className="brand-name">FLOWSAFE</div>
            <div className="brand-caption">Flood intelligence</div>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="side-nav">
          {visibleNav.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={18} />
              <span>{label}</span>

              {to === '/' && <span className="nav-dot" />}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <CircleHelp size={17} />
            </div>

            <b>Need a hand?</b>

            <p>
              Explore the demo and learn how FLOWSAFE works.
            </p>
          </div>

          <div className="academic-note">
            Academic prototype · simulated data only
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="crumb-slash">/</span>
            <b>Flood monitoring</b>
          </div>

          <div className="topbar-right">
            <span className="live-pill">
              <i />
              {s.running
                ? 'Simulation live'
                : 'Simulation paused'}
            </span>

            <span className="top-date">
              {format(now, 'EEE, d MMM · HH:mm:ss', {
                locale: id,
              })}
            </span>

            <button
              className="icon-button"
              title="Notifications"
              type="button"
            >
              <Bell size={17} />

              <span className="notification-count">
                {alerts.length}
              </span>
            </button>

            <div
              className="avatar"
              title={profile.full_name}
            >
              {profile.full_name?.slice(0, 2).toUpperCase() ||
                'FS'}
            </div>

            <button
              className="icon-button"
              title="Keluar"
              onClick={onLogout}
              type="button"
            >
              <LogOut size={17} />
            </button>
          </div>
        </header>

        <div
          style={{
            padding: '7px 22px',
            background: '#f5f8f4',
            borderBottom: '1px solid #e6ece5',
            fontSize: 11,
            color: '#66766a',
          }}
        >
          Login sebagai <strong>{profile.full_name}</strong>
          {' · '}
          Role: <strong>{role.toUpperCase()}</strong>
        </div>

        <nav className="mobile-nav">
          {visibleNav.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {s.siren?.active && (
          <div className="siren-on siren-banner">
            ◉ SIMULATED SIREN ACTIVE
            <span> — no physical siren is connected</span>
          </div>
        )}

        {s.storageError && (
          <div className="storage-banner">
            Browser storage full or unavailable — export CSV from
            Black Box to preserve records.
          </div>
        )}

        {toast && (
          <div
            role="alert"
            className="toast"
            style={{
              borderColor:
                LEVEL_COLOR[toast.level] || '#577d5d',
            }}
          >
            <div className="toast-head">
              <b
                style={{
                  color:
                    LEVEL_COLOR[toast.level] || '#577d5d',
                }}
              >
                FLOOD ALERT · {toast.level}
              </b>

              <button
                onClick={() => setToast(null)}
                type="button"
              >
                <X size={15} />
              </button>
            </div>

            <div className="toast-meta">
              {toast.from} · {toast.location} ·{' '}
              {toast.ts
                ? format(new Date(toast.ts), 'HH:mm:ss')
                : ''}
              {' · SIMULATION'}
            </div>

            <p>{toast.desc}</p>

            <small>
              Recommended action: {toast.action}
            </small>
          </div>
        )}

        <main className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />

            <Route
              path="/monitoring"
              element={<LiveMonitoring />}
            />

            <Route
              path="/risk"
              element={<RiskAnalysis />}
            />

            <Route
              path="/blackbox"
              element={<BlackBox />}
            />

            <Route
              path="/investigation"
              element={<Investigation />}
            />

            <Route
              path="/simulation"
              element={<DeviceSimulation />}
            />

            <Route
              path="/structures"
              element={<DataStructureLab />}
            />

            <Route
              path="/users"
              element={
                role === 'admin'
                  ? <UserManagement />
                  : <Navigate to="/" replace />
              }
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </main>

        <footer className="site-footer">
          <span>
            FLOWSAFE <span>· Flood early warning concept</span>
          </span>

          <span>
            Demo environment · Not for real emergency use
          </span>
        </footer>
      </div>
    </div>
  );
}

// =============================================================
// ROOT APP
// =============================================================

export default function App() {
  const {
    user,
    profile,
    role,
    loading,
    profileError,
    signOut,
  } = useAuth();

  const handleLogout = async () => {
    const { error } = await signOut();

    if (error) {
      console.error('Gagal keluar:', error);
      alert('Gagal keluar dari akun. Silakan coba kembali.');
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Login />;
  }

  if (profileError) {
    return (
      <AccountError
        message={`Profil akun gagal dimuat: ${profileError}`}
        onLogout={handleLogout}
      />
    );
  }

  if (!profile) {
    return (
      <AccountError
        message="Profil akun tidak ditemukan. Hubungi administrator FLOWSAFE."
        onLogout={handleLogout}
      />
    );
  }

  if (role === 'warga') {
    return (
      <CitizenPage
        profile={profile}
        onLogout={handleLogout}
      />
    );
  }

  if (role === 'admin' || role === 'petugas') {
    return (
      <Workspace
        profile={profile}
        role={role}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <AccountError
      message={`Role akun "${role || 'tidak diketahui'}" tidak dikenali. Hubungi administrator.`}
      onLogout={handleLogout}
    />
  );
}
