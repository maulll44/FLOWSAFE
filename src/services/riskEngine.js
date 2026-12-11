
// Threshold ILUSTRATIF untuk demo — bukan standar keselamatan sungai sebenarnya.
export const LEVELS = ['NORMAL', 'WASPADA', 'SIAGA', 'BAHAYA'];

export const DEFAULT_THRESHOLDS = {
  level: [150, 200, 250],
  rain: [20, 40, 60],
  rise: [40, 80, 150],
};

const score = (value, thresholds) =>
  thresholds.filter((threshold) => value >= threshold).length;

export function assess(station, thresholds = DEFAULT_THRESHOLDS) {
  const parts = [
    ['Ketinggian air', score(station.level, thresholds.level), `${station.level.toFixed(0)} cm`],
    ['Curah hujan', score(station.rain, thresholds.rain), `${station.rain.toFixed(0)} mm/jam`],
    ['Laju kenaikan', score(station.rise, thresholds.rise), `${station.rise.toFixed(1)} cm/jam`],
  ];

  const idx = Math.max(...parts.map((part) => part[1]));

  const reasons = parts
    .filter((part) => part[1] > 0)
    .map((part) => `${part[0]} ${part[2]} → tingkat ${LEVELS[part[1]]}`);

  return {
    idx,
    level: LEVELS[idx],
    reasons: reasons.length ? reasons : ['Semua parameter di bawah threshold'],
  };
}

export function summarize(per, stations) {
  const blind = per.every((item) => item.idx < 0);
  const idx = Math.max(0, ...per.map((item) => item.idx));

  const reasons = per.flatMap((item, index) =>
    item.idx === idx && idx > 0
      ? item.reasons.map((reason) => `${stations[index].name}: ${reason}`)
      : []
  );

  return {
    idx,
    blind,
    level: blind ? 'OFFLINE' : LEVELS[idx],
    reasons: blind
      ? ['Semua sensor offline — status wilayah tidak dapat ditentukan']
      : reasons.length
        ? reasons
        : ['Semua parameter di bawah threshold'],
  };
}

export function assessAll(stations, thresholds = DEFAULT_THRESHOLDS) {
  // Penilaian awal setiap sensor.
  const per = stations.map((station) =>
    station.online
      ? assess(station, thresholds)
      : {
        idx: -1,
        level: 'OFFLINE',
        reasons: ['Sensor offline — data tidak tersedia'],
      }
  );

  // Urutkan indeks berdasarkan order hulu ke hilir.
  // Hasil per tetap mengikuti urutan asli array stations.
  const orderedIndexes = stations
    .map((station, index) => ({
      index,
      order: Number.isFinite(station.order) ? station.order : index + 1,
    }))
    .sort((a, b) => a.order - b.order);

  // Pengaruh status hulu diteruskan ke sensor hilir.
  for (let i = 1; i < orderedIndexes.length; i++) {
    const upstreamIndex = orderedIndexes[i - 1].index;
    const downstreamIndex = orderedIndexes[i].index;

    const upstream = per[upstreamIndex];
    const downstream = per[downstreamIndex];

    // Sensor offline tidak diberi status perkiraan.
    if (upstream.idx < 0 || downstream.idx < 0) continue;

    const influencedLevel = upstream.idx - 1;

    if (influencedLevel > downstream.idx) {
      downstream.idx = influencedLevel;
      downstream.level = LEVELS[influencedLevel];
      downstream.reasons = [
        ...downstream.reasons,
        `Pengaruh sensor hulu: ${stations[upstreamIndex].name} (${upstream.level})`,
      ];
    }
  }

  return {
    per,
    region: summarize(per, stations),
  };
}
