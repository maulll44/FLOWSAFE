
const sec = (a, b) =>
  Math.round((new Date(b) - new Date(a)) / 1000);

const STATION_IDS = [
  'S01',
  'S02',
  'S03',
  'S04',
  'S05',
  'S06',
  'S07',
  'S08',
];

export function investigate(logs, readings, from, to) {
  const L = logs.filter((l) => l.ts >= from && l.ts <= to);

  const alerts = L.filter(
    (l) =>
      l.category === 'ALERT' &&
      l.title?.startsWith('Peringatan')
  );

  const sirens = L.filter(
    (l) =>
      l.category === 'ALERT' &&
      l.title?.startsWith('Sirene')
  );

  const firstTo = (level) =>
    alerts.find((a) =>
      a.title.endsWith('→ ' + level)
    );

  const w = firstTo('WASPADA');
  const si = firstTo('SIAGA');
  const b = firstTo('BAHAYA');

  const sOn =
    b &&
    sirens.find(
      (x) =>
        x.title.includes('aktif') &&
        x.ts >= b.ts
    );

  const sOff =
    sOn &&
    sirens.find(
      (x) =>
        x.title.includes('berhenti') &&
        x.ts >= sOn.ts
    );

  const rec =
    b &&
    alerts.find(
      (a) =>
        a.ts > b.ts &&
        a.title.endsWith('→ NORMAL')
    );

  const d = (x, y) =>
    x && y
      ? sec(x.ts, y.ts) + ' detik'
      : '—';

  const metrics = [
    ['Waspada → Siaga', d(w, si)],
    ['Siaga → Bahaya', d(si, b)],
    ['Bahaya → sirene aktif (waktu respons)', d(b, sOn)],
    ['Durasi sirene', d(sOn, sOff)],
    ['Bahaya → pulih NORMAL', d(b, rec)],
  ];

  // Kelompokkan pembacaan berdasarkan timestamp.
  // Satu timestamp dapat memiliki data dari delapan stasiun.
  const grouped = new Map();

  readings
    .filter((r) => r.ts >= from && r.ts <= to)
    .forEach((r) => {
      if (!r.station || !r.ts) return;

      const stationId = String(r.station).toUpperCase();

      // Format ID yang digunakan engine saat ini: S01 sampai S08.
      if (!STATION_IDS.includes(stationId)) return;

      const key = r.ts;

      const row = grouped.get(key) || {
        t: key.slice(11, 19),
        timestamp: key,
      };

      row[stationId] = Number(r.level);
      row[`r${stationId}`] = Number(r.rain);

      grouped.set(key, row);
    });

  const chart = [...grouped.values()].sort(
    (a, b) =>
      new Date(a.timestamp) - new Date(b.timestamp)
  );

  return {
    logs: L,
    alerts,
    sirens,
    metrics,
    chart,
    status: L.filter((l) => l.category === 'STATUS'),
    operator: L.filter((l) => l.category === 'OPERATOR'),
    devices: L.filter((l) => l.category === 'DEVICE'),
  };
}
