
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  CloudRain,
  Radio,
  Siren,
  Waves,
  ArrowUpRight,
  Bell,
} from 'lucide-react';
import { useSim } from '../contexts/SimContext';
import { ACTION, LEVEL_COLOR } from '../utils/levels';
import { Badge, Card, Empty, SimTag, Stat, btn } from '../components/common/ui';

const ICON = {
  ENV: Waves,
  DEVICE: Radio,
  STATUS: Activity,
  ALERT: Bell,
  OPERATOR: Activity,
  SYSTEM: Activity,
};

const SERIES = [
  ['S01', 'Stasiun 01 — Hulu', '#66845a'],
  ['S02', 'Stasiun 02 — Hulu Tengah', '#d99a2b'],
  ['S03', 'Stasiun 03 — Tengah Hulu', '#3f7f93'],
  ['S04', 'Stasiun 04 — Tengah', '#9b6bb0'],
  ['S05', 'Stasiun 05 — Tengah Hilir', '#d46f55'],
  ['S06', 'Stasiun 06 — Hilir Tengah', '#558b9e'],
  ['S07', 'Stasiun 07 — Hilir', '#8b8750'],
  ['S08', 'Stasiun 08 — Muara', '#bd6590'],
];

export default function Dashboard() {
  const { state: s, engine } = useSim();
  const [reportText, setReportText] = useState('');
  const [reportSettlement, setReportSettlement] = useState('K02');

  const region = s.region || { level: 'NORMAL', reasons: [] };
  const online = s.stations.filter((x) => x.online);

  const peak = online.length
    ? online.reduce((a, b) => (b.level > a.level ? b : a))
    : null;

  const maxRain = online.length
    ? Math.max(...online.map((x) => x.rain))
    : null;

  const maxRise = online.length
    ? Math.max(...online.map((x) => x.rise))
    : null;

  const color = LEVEL_COLOR[region.level] || LEVEL_COLOR.NORMAL;

  return (
    <div className="dashboard">
      <div className="welcome-row">
        <div className="welcome-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            Ringkasan wilayah <SimTag />
          </div>

          <h1>Pemantauan banjir <em>real-time</em></h1>

          <p>
            Seluruh data berasal dari simulasi 8 stasiun pemantauan sungai
            dari hulu hingga muara. Belum tervalidasi untuk peringatan
            bencana nyata.
          </p>
        </div>

        <div className="welcome-actions">
          <span className="updated-label">
            {s.running ? 'Simulasi berjalan' : 'Simulasi dijeda'}
          </span>

          <Link className="primary-link" to="/monitoring">
            Buka peta & monitoring <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>

      <section className="status-hero" style={{ '--level-color': color }}>
        <div className="status-copy">
          <span className="section-kicker">Status wilayah saat ini</span>

          <div className="status-title-row">
            <h2 style={{ color }}>{region.level}</h2>
            <Badge level={region.level} />
          </div>

          <p>{ACTION[region.level] || ACTION.NORMAL}</p>

          <ul className="reason-list">
            {(region.reasons || []).slice(0, 4).map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>

        <div className="status-visual">
          <div className="river-visual" />
          <div className="river-tag">
            <Waves size={13} />
            Titik tertinggi: {peak ? peak.name : '—'}
          </div>
          <div className="river-line" />

          <div className="water-reading">
            <span>Ketinggian air</span>

            <strong>
              {peak ? peak.level.toFixed(0) : '—'}
              <small> cm</small>
            </strong>

            <div className="reading-foot">
              <span className="trend-mark">
                {peak
                  ? peak.rise > 5
                    ? '▲ naik'
                    : peak.rise < -5
                      ? '▼ turun'
                      : '● stabil'
                  : 'offline'}
              </span>

              <span>
                {peak
                  ? `${peak.rise >= 0 ? '+' : ''}${peak.rise.toFixed(0)} cm/jam`
                  : ''}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="stats-grid">
        <Stat
          label="Stasiun online"
          value={`${online.length}/${s.stations.length}`}
          sub={
            online.length < s.stations.length
              ? 'Ada perangkat offline'
              : 'Semua perangkat aktif'
          }
          icon={<Radio size={16} />}
        />

        <Stat
          label="Air tertinggi"
          value={peak ? peak.level.toFixed(0) : '—'}
          unit=" cm"
          sub={peak?.name}
          icon={<Waves size={16} />}
        />

        <Stat
          label="Hujan maksimum"
          value={maxRain == null ? '—' : maxRain.toFixed(0)}
          unit=" mm/j"
          sub={
            maxRise == null
              ? ''
              : `Laju naik maks ${maxRise.toFixed(0)} cm/jam`
          }
          icon={<CloudRain size={16} />}
        />

        <Stat
          label="Sirene"
          value={s.siren.active ? 'AKTIF' : 'Mati'}
          sub={
            s.siren.active
              ? `Oleh ${s.siren.by} (simulasi)`
              : 'Tidak ada sirene fisik terhubung'
          }
          icon={<Siren size={16} />}
        />
      </div>

      <div className="charts-grid">
        <Card
          title="Ketinggian air per stasiun"
          subtitle="cm · 40 pembacaan terakhir"
          action={
            <span className="chart-live">
              <i />
              LIVE
            </span>
          }
        >
          <div className="chart-area">
            {s.history.length === 0 ? (
              <Empty text="Menunggu data pertama…" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={s.history}
                  margin={{ top: 10, right: 15, left: 0, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e7ebe2"
                  />

                  <XAxis
                    dataKey="t"
                    tick={{ fontSize: 10 }}
                    minTickGap={30}
                  />

                  <YAxis
                    tick={{ fontSize: 10 }}
                    domain={[0, 'auto']}
                  />

                  <Tooltip />
                  <Legend
                    wrapperStyle={{ fontSize: 10 }}
                  />

                  {SERIES.map(([key, name, chartColor]) => (
                    <Line
                      key={key}
                      type="monotone"
                      dataKey={key}
                      name={name}
                      stroke={chartColor}
                      dot={false}
                      strokeWidth={2}
                      connectNulls={false}
                      isAnimationActive={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card
          title="Peringatan terbaru"
          subtitle="Dibuat hanya saat status wilayah berubah"
          action={<span className="small-count">{s.alerts.length}</span>}
        >
          {s.alerts.length === 0 ? (
            <Empty text="Belum ada peringatan" />
          ) : (
            s.alerts.slice(0, 4).map((a) => (
              <div className="alert-item" key={a.id}>
                <div>
                  <Badge level={a.level} />
                  <span className="alert-time">
                    {a.from} → {a.level} ·{' '}
                    {format(new Date(a.ts), 'dd/MM HH:mm:ss')} · SIMULASI
                  </span>
                </div>

                <p>{a.desc}</p>
                <small>Tindakan: {a.action}</small>
              </div>
            ))
          )}
        </Card>
      </div>

      <div className="bottom-grid">
        <Card
          title="Aktivitas sistem"
          subtitle="Rekaman terbaru Black Box"
          action={
            <Link className="text-link" to="/blackbox">
              Lihat semua
            </Link>
          }
        >
          {s.recent.length === 0 ? (
            <Empty text="Belum ada aktivitas" />
          ) : (
            <ul className="activity-list">
              {s.recent.slice(0, 6).map((r) => {
                const I = ICON[r.category] || Activity;

                return (
                  <li key={r.id}>
                    <span className="activity-icon">
                      <I size={14} />
                    </span>

                    <div>
                      <b>{r.title}</b>
                      <small>
                        {r.category} · {r.station || 'sistem'}
                      </small>
                    </div>

                    <span
                      className="activity-time"
                      style={{ marginLeft: 'auto' }}
                    >
                      {format(new Date(r.ts), 'HH:mm:ss')}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card
          title="Kontrol sirene simulasi"
          subtitle="Tidak ada sirene fisik; hanya mencatat ke Black Box"
        >
          <p style={{ fontSize: 12 }}>
            Status:{' '}
            <b style={{ color: s.siren.active ? '#b9473d' : undefined }}>
              {s.siren.active ? 'AKTIF' : 'Mati'}
            </b>
          </p>

          <div className="siren-controls">
            <button
              className={btn}
              onClick={() => engine.activateSiren('operator (manual)')}
              disabled={s.siren.active}
            >
              Aktifkan sirene
            </button>

            <button
              className={btn}
              onClick={() => engine.stopSiren('operator (manual)')}
              disabled={!s.siren.active}
            >
              Hentikan sirene
            </button>

            <button
              className={btn}
              onClick={() => engine.runIncidentScenario()}
              disabled={s.scriptActive}
            >
              Skenario insiden contoh
            </button>
          </div>
        </Card>
      </div>

      <div className="bottom-grid">
        <Card
          title={`Antrean laporan warga (${s.queuedReportCount || 0})`}
          subtitle="Queue FIFO: laporan baru masuk antrean sebelum diproses ke daftar aktif"
        >
          <div className="flex flex-wrap gap-2" style={{ marginBottom: 10 }}>
            <select
              value={reportSettlement}
              onChange={(e) => setReportSettlement(e.target.value)}
              className="rounded border border-[#dce4d7] bg-white px-2 py-1 text-xs"
            >
              <option value="K01">Permukiman Hulu (K01)</option>
              <option value="K02">Permukiman Utara (K02)</option>
              <option value="K03">Permukiman Tengah (K03)</option>
              <option value="K04">Permukiman Hilir (K04)</option>
              <option value="K05">Permukiman Selatan (K05)</option>
            </select>
            <input
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              placeholder="Tulis laporan warga (simulasi)..."
              className="min-w-44 flex-1 rounded border border-[#dce4d7] bg-white px-2 py-1 text-xs"
            />
            <button
              className={btn}
              onClick={() => {
                if (!reportText.trim()) return;
                engine.submitCitizenReport({
                  settlementId: reportSettlement,
                  settlementName: reportSettlement,
                  description: reportText,
                });
                setReportText('');
              }}
            >
              Kirim ke antrean
            </button>
            <button
              className={btn}
              disabled={!s.queuedReportCount}
              onClick={() => engine.processNextCitizenReport()}
            >
              Proses berikutnya
            </button>
          </div>

          {!s.queuedReports?.length ? (
            <Empty text="Antrean laporan kosong" />
          ) : (
            <ul className="activity-list">
              {s.queuedReports.slice(0, 5).map((r) => (
                <li key={r.id}>
                  <div>
                    <b>{r.settlementName} · {r.category}</b>
                    <small>{r.description}</small>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title={`Daftar laporan aktif (${s.activeReportCount || 0})`}
          subtitle="Linked List: laporan yang sedang ditangani petugas"
        >
          {!s.activeReports?.length ? (
            <Empty text="Belum ada laporan aktif" />
          ) : (
            <ul className="activity-list">
              {s.activeReports.map((r) => (
                <li key={r.id}>
                  <div>
                    <b>{r.settlementName} · {r.id}</b>
                    <small>{r.description}</small>
                  </div>
                  <button
                    className={btn}
                    style={{ marginLeft: 'auto' }}
                    onClick={() => engine.resolveCitizenReport(r.id)}
                  >
                    Selesaikan
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="disclaimer">
        Prototipe akademik — data simulasi. Ambang batas bersifat ilustratif
        dan harus ditetapkan per lokasi bersama pihak berwenang.
      </div>
    </div>
  );
}
