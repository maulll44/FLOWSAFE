
import * as db from './databaseService.js';
import {
  assessAll,
  summarize,
  DEFAULT_THRESHOLDS,
  LEVELS,
} from './riskEngine.js';
import { ACTION } from '../utils/levels.js';
import { format } from 'date-fns';
import { Stack } from '../structures/Stack.js';
import { Queue } from '../structures/Queue.js';
import { LinkedList } from '../structures/LinkedList.js';

const SCHEMA_VERSION = 2;

const BASE = [
  { id: 'S01', code: 'S01', order: 1, name: 'Stasiun 01 — Hulu' },
  { id: 'S02', code: 'S02', order: 2, name: 'Stasiun 02 — Hulu Tengah' },
  { id: 'S03', code: 'S03', order: 3, name: 'Stasiun 03 — Tengah Hulu' },
  { id: 'S04', code: 'S04', order: 4, name: 'Stasiun 04 — Tengah' },
  { id: 'S05', code: 'S05', order: 5, name: 'Stasiun 05 — Tengah Hilir' },
  { id: 'S06', code: 'S06', order: 6, name: 'Stasiun 06 — Hilir Tengah' },
  { id: 'S07', code: 'S07', order: 7, name: 'Stasiun 07 — Hilir' },
  { id: 'S08', code: 'S08', order: 8, name: 'Stasiun 08 — Muara' },
];

const NORMAL_L = [70, 75, 80, 78, 82, 85, 88, 90];
const NORMAL_R = [2, 2, 2, 2, 2, 2, 2, 2];

// Jeda kumulatif propagasi antarstasiun.
// Setiap stasiun berikutnya mulai menerima perubahan
// setelah jeda 1–2 tick dari stasiun sebelumnya.
const buildPropagationDelays = () => {
  const delays = {};
  let elapsed = 0;

  BASE.forEach((station, index) => {
    delays[station.id] = elapsed;
    elapsed += index % 2 === 0 ? 1 : 2;
  });

  return delays;
};

export const SCENARIOS = {
  normal: {
    label: 'Kondisi normal',
    L: NORMAL_L,
    R: NORMAL_R,
    rate: 0.08,
  },
  light: {
    label: 'Hujan ringan',
    L: [100, 102, 105, 108, 110, 112, 115, 118],
    R: [12, 12, 11, 11, 10, 10, 9, 9],
    rate: 0.06,
  },
  heavy: {
    label: 'Hujan deras',
    L: [170, 168, 166, 164, 162, 160, 158, 156],
    R: [30, 29, 28, 28, 27, 26, 25, 24],
    rate: 0.06,
  },
  rapid: {
    label: 'Air naik cepat',
    L: [260, 245, 230, 215, 200, 185, 170, 155],
    R: [70, 68, 65, 62, 60, 58, 55, 52],
    rate: 0.25,
  },
  siaga: {
    label: 'Siaga banjir',
    L: [225, 220, 215, 210, 205, 200, 195, 190],
    R: [48, 47, 46, 45, 44, 43, 42, 41],
    rate: 0.08,
  },
  bahaya: {
    label: 'Bahaya banjir',
    L: [300, 295, 290, 285, 280, 275, 270, 265],
    R: [85, 82, 80, 78, 75, 72, 70, 68],
    rate: 0.1,
  },
  middle: {
    label: 'Banjir bagian tengah (lokal)',
    L: [75, 80, 230, 260, 245, 100, 90, 85],
    R: [2, 2, 48, 60, 52, 8, 5, 3],
    rate: 0.2,
  },
  sensor: {
    label: 'Sensor rusak (hilir)',
    L: NORMAL_L,
    R: NORMAL_R,
    rate: 0.06,
    off: ['S08'],
  },
  internet: {
    label: 'Internet terputus',
    L: NORMAL_L,
    R: NORMAL_R,
    rate: 0.06,
    off: BASE.map((station) => station.id),
  },
};

const now = () => new Date().toISOString();

const isValidThresholds = (thresholds) =>
  thresholds &&
  ['level', 'rain', 'rise'].every(
    (key) =>
      Array.isArray(thresholds[key]) &&
      thresholds[key].length === 3 &&
      thresholds[key].every(Number.isFinite)
  );

const freshStations = () =>
  BASE.map((station, index) => ({
    ...station,
    level: NORMAL_L[index],
    rain: NORMAL_R[index],
    rise: 0,
    online: true,
    risk: 'NORMAL',
    reasons: [],
    updated: now(),
  }));

const resolveStationIndex = (stations, value) => {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value >= 0 && value < stations.length
      ? value
      : -1;
  }

  return stations.findIndex((station) => station.id === value);
};

class Engine {
  listeners = new Set();
  timer = null;
  propagation = null;
  configUndoStack = new Stack();
  reportQueue = new Queue();
  activeReports = new LinkedList();
  reportSeq = 0;

  constructor() {
    const saved = db.getEngineState();

    const validV2 =
      saved?.schemaVersion === SCHEMA_VERSION &&
      Array.isArray(saved.stations) &&
      saved.stations.length === BASE.length &&
      BASE.every((base) =>
        saved.stations.some((station) => station.id === base.id)
      );

    if (validV2) {
      this.s = {
        ...saved,
        alerts: db.getAlerts().slice(0, 30),
      };
    } else {
      this.s = this.fresh();

      if (saved) {
        // Pertahankan pengaturan operator yang masih kompatibel.
        this.s.intervalMs = saved.intervalMs || this.s.intervalMs;
        this.s.running = saved.running ?? this.s.running;
        this.s.thresholds = isValidThresholds(saved.thresholds)
          ? saved.thresholds
          : DEFAULT_THRESHOLDS;
        this.s.recent = Array.isArray(saved.recent) ? saved.recent : [];

        this.log({
          category: 'SYSTEM',
          title: 'Migrasi struktur simulasi ke v2',
          detail: `Struktur engine lama (${saved.stations?.length || 0} stasiun) diganti menjadi 8 stasiun. Rekaman Black Box lama dipertahankan.`,
          station: null,
        });
      } else {
        this.log({
          category: 'SYSTEM',
          title: 'Sistem FLOWSAFE diinisialisasi (mode demo)',
          detail: '8 stasiun simulasi dibuat',
          station: null,
        });
      }
    }

    this.hydrateCitizenReports();
    this.snapshot = { ...this.s };

    if (this.s.running) this.startTimer();
  }

  hydrateCitizenReports() {
    const savedReports = db.getCitizenReports();

    if (Array.isArray(savedReports?.queue)) {
      for (const item of savedReports.queue) {
        this.reportQueue.enqueue(item);
      }
    }

    if (Array.isArray(savedReports?.active)) {
      for (const item of savedReports.active) {
        this.activeReports.append(item);
      }
    }
  }

  persistCitizenReports() {
    db.saveCitizenReports({
      queue: this.reportQueue.toArray(),
      active: this.activeReports.toArray(),
    });
  }

  fresh() {
    return {
      schemaVersion: SCHEMA_VERSION,
      stations: freshStations(),
      running: true,
      intervalMs: 3000,
      scenario: 'normal',
      target: {
        L: [...NORMAL_L],
        R: [...NORMAL_R],
        off: [],
        rate: 0.08,
      },
      blind: false,
      siren: { active: false, since: null, by: null },
      regionIdx: 0,
      region: {
        idx: 0,
        level: 'NORMAL',
        reasons: [],
      },
      thresholds: DEFAULT_THRESHOLDS,
      history: [],
      recent: [],
      alerts: db.getAlerts().slice(0, 30),
      tick: 0,
      logCount: db.getLogs().length,
    };
  }

  subscribe = (fn) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getSnapshot = () => this.snapshot;

  emit() {
    this.s.schemaVersion = SCHEMA_VERSION;

    db.saveEngineState({
      ...this.s,
      alerts: [],
    });

    this.snapshot = {
      ...this.s,
      stations: this.s.stations.map((station) => ({ ...station })),
      scriptActive: !!this.script,
      storageError: db.storageFailed(),
      canUndoConfig: !this.configUndoStack.isEmpty(),
      undoDepth: this.configUndoStack.size(),
      queuedReports: this.reportQueue.toArray(),
      queuedReportCount: this.reportQueue.size(),
      activeReports: this.activeReports.toArray(),
      activeReportCount: this.activeReports.size(),
    };

    this.listeners.forEach((listener) => listener());
  }

  log(entry) {
    const record = db.appendLog(entry);

    this.s.recent = [record, ...this.s.recent].slice(0, 12);
    this.s.logCount++;

    return record;
  }

  startTimer() {
    clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), this.s.intervalMs);
  }

  start() {
    this.s.running = true;
    this.startTimer();

    this.log({
      category: 'OPERATOR',
      title: 'Simulasi dimulai/dilanjutkan',
      detail: `Interval ${this.s.intervalMs} ms`,
      station: null,
    });

    this.emit();
  }

  pause() {
    this.s.running = false;
    clearInterval(this.timer);

    this.log({
      category: 'OPERATOR',
      title: 'Simulasi dijeda',
      detail: '',
      station: null,
    });

    this.emit();
  }

  setIntervalMs(ms, { recordUndo = true } = {}) {
    if (recordUndo && this.s.intervalMs !== ms) {
      this.configUndoStack.push({
        type: 'intervalMs',
        prev: this.s.intervalMs,
      });
    }

    this.s.intervalMs = ms;

    if (this.s.running) this.startTimer();

    this.log({
      category: 'OPERATOR',
      title: 'Interval simulasi diubah',
      detail: `${ms} ms`,
      station: null,
    });

    this.emit();
  }

  reset() {
    // Black Box tidak pernah dihapus ketika simulasi di-reset.
    if (this.s.siren.active) {
      this.stopSiren('reset simulasi');
    }

    const previous = LEVELS[this.s.regionIdx];
    const wasRunning = this.s.running;

    this.script = null;
    this.propagation = null;
    this.configUndoStack.clear();

    for (const timeout of Object.values(this.mt || {})) {
      clearTimeout(timeout);
    }

    this.mt = {};
    this.pend = {};

    const keep = {
      intervalMs: this.s.intervalMs,
      thresholds: this.s.thresholds,
      recent: this.s.recent,
      logCount: this.s.logCount,
    };

    this.s = {
      ...this.fresh(),
      ...keep,
      running: wasRunning,
    };

    this.log({
      category: 'OPERATOR',
      title: 'Simulasi di-reset',
      detail: `State simulasi dikembalikan ke awal (status wilayah sebelumnya: ${previous}). Rekaman Black Box dipertahankan.`,
      station: null,
    });

    if (this.s.running) this.startTimer();
    else clearInterval(this.timer);

    this.emit();
  }

  setScenario(key) {
    const scenario = SCENARIOS[key];
    if (!scenario) return;

    this.s.scenario = key;

    this.s.target = {
      L: [...scenario.L],
      R: [...scenario.R],
      off: [...(scenario.off || [])],
      rate: scenario.rate,
    };

    // Propagasi bertahap untuk skenario air naik cepat
    // dan rangkaian skenario insiden.
    const usePropagation = key === 'rapid' || !!this.script;

    this.propagation = usePropagation
      ? {
        startTick: this.s.tick,
        delays: buildPropagationDelays(),
      }
      : null;

    this.s.stations.forEach((station) => {
      this.applyOnline(
        station,
        !(scenario.off || []).includes(station.id)
      );
    });

    this.log({
      category: 'OPERATOR',
      title: `Skenario: ${scenario.label}`,
      detail: usePropagation
        ? 'Propagasi banjir hulu ke hilir diaktifkan dengan jeda 1–2 tick antarstasiun'
        : 'Skenario simulasi dipilih operator',
      station: null,
    });

    this.evaluate();
    this.emit();
  }

  setManual(value, patch) {
    const index = resolveStationIndex(this.s.stations, value);
    if (index < 0) return;

    const station = this.s.stations[index];

    Object.assign(station, patch);
    station.updated = now();

    const L = [...this.s.target.L];
    const R = [...this.s.target.R];

    if (patch.level != null) L[index] = patch.level;
    if (patch.rain != null) R[index] = patch.rain;

    this.s.target = {
      ...this.s.target,
      L,
      R,
    };

    this.s.scenario = 'manual';
    this.propagation = null;

    this.pend = {
      ...(this.pend || {}),
      [station.id]: {
        ...(this.pend?.[station.id] || {}),
        ...patch,
      },
    };

    clearTimeout(this.mt?.[station.id]);
    this.mt = { ...(this.mt || {}) };

    this.mt[station.id] = setTimeout(() => {
      this.log({
        category: 'OPERATOR',
        title: `Pengaturan manual ${station.name}`,
        detail: JSON.stringify(this.pend[station.id]),
        station: station.id,
      });

      delete this.pend[station.id];
      delete this.mt[station.id];

      this.emit();
    }, 800);

    this.evaluate();
    this.emit();
  }

  applyOnline(station, online) {
    if (station.online === online) return;

    station.online = online;
    station.updated = now();

    if (online) {
      station.skipRise = true;
      station.rise = 0;
    }

    this.log({
      category: 'DEVICE',
      title: online ? 'Perangkat kembali online' : 'Perangkat offline',
      detail: online ? 'Koneksi pulih' : 'Perangkat tidak mengirim data',
      station: station.id,
    });
  }

  setOnline(value, online) {
    const index = resolveStationIndex(this.s.stations, value);
    if (index < 0) return;

    this.applyOnline(this.s.stations[index], online);
    this.s.scenario = 'manual';
    this.propagation = null;

    this.evaluate();
    this.emit();
  }

  setThresholds(thresholds, { recordUndo = true } = {}) {
    if (!isValidThresholds(thresholds)) return;

    if (recordUndo) {
      this.configUndoStack.push({
        type: 'thresholds',
        prev: {
          level: [...this.s.thresholds.level],
          rain: [...this.s.thresholds.rain],
          rise: [...this.s.thresholds.rise],
        },
      });
    }

    this.s.thresholds = thresholds;

    this.log({
      category: 'OPERATOR',
      title: 'Threshold diubah',
      detail: JSON.stringify(thresholds),
      station: null,
    });

    this.evaluate();
    this.emit();
  }

  undoConfig() {
    if (this.configUndoStack.isEmpty()) return false;

    const entry = this.configUndoStack.pop();

    if (entry.type === 'thresholds') {
      this.s.thresholds = entry.prev;
      this.log({
        category: 'OPERATOR',
        title: 'Undo konfigurasi threshold',
        detail: JSON.stringify(entry.prev),
        station: null,
      });
      this.evaluate();
      this.emit();
      return true;
    }

    if (entry.type === 'intervalMs') {
      this.s.intervalMs = entry.prev;
      if (this.s.running) this.startTimer();
      this.log({
        category: 'OPERATOR',
        title: 'Undo konfigurasi interval',
        detail: `${entry.prev} ms`,
        station: null,
      });
      this.emit();
      return true;
    }

    return false;
  }

  submitCitizenReport({
    reporter = 'Warga',
    settlementId = 'K01',
    settlementName = 'Wilayah Simulasi',
    category = 'Genangan',
    description = '',
  } = {}) {
    const cleanDesc = String(description).trim();
    if (!cleanDesc) return null;

    this.reportSeq += 1;
    const report = {
      id: `REP-${Date.now()}-${this.reportSeq}`,
      ts: now(),
      reporter: String(reporter || 'Warga').trim(),
      settlementId,
      settlementName,
      category,
      description: cleanDesc,
      status: 'QUEUED',
      source: 'SIMULATION',
    };

    this.reportQueue.enqueue(report);
    this.persistCitizenReports();

    this.log({
      category: 'OPERATOR',
      title: `Laporan warga masuk antrean (${settlementName})`,
      detail: `${category}: ${cleanDesc}`,
      station: null,
    });

    this.emit();
    return report;
  }

  processNextCitizenReport() {
    const next = this.reportQueue.dequeue();
    if (!next) return null;

    const activeItem = {
      ...next,
      status: 'ACTIVE',
      processedAt: now(),
    };

    this.activeReports.prepend(activeItem);
    this.persistCitizenReports();

    this.log({
      category: 'OPERATOR',
      title: `Laporan warga diproses (${activeItem.settlementName})`,
      detail: `${activeItem.id}: ${activeItem.description}`,
      station: null,
    });

    this.emit();
    return activeItem;
  }

  resolveCitizenReport(id) {
    const removed = this.activeReports.removeBy((item) => item.id === id);
    if (!removed) return null;

    this.persistCitizenReports();

    this.log({
      category: 'OPERATOR',
      title: `Laporan warga diselesaikan (${removed.settlementName})`,
      detail: `${removed.id}: ${removed.description}`,
      station: null,
    });

    this.emit();
    return removed;
  }

  activateSiren(by = 'operator') {
    if (this.s.siren.active) return;

    this.s.siren = {
      active: true,
      since: now(),
      by,
    };

    this.log({
      category: 'ALERT',
      title: 'Sirene SIMULASI aktif',
      detail: `Dipicu oleh ${by}`,
      station: null,
    });

    this.emit();
  }

  stopSiren(by = 'operator') {
    if (!this.s.siren.active) return;

    const duration = Math.round(
      (Date.now() - new Date(this.s.siren.since)) / 1000
    );

    this.s.siren = {
      active: false,
      since: null,
      by: null,
    };

    this.log({
      category: 'ALERT',
      title: 'Sirene SIMULASI berhenti',
      detail: `Dihentikan oleh ${by}, durasi ${duration} detik`,
      station: null,
    });

    this.emit();
  }

  runIncidentScenario() {
    if (!this.s.running) this.start();

    this.script = {
      steps: ['light', 'heavy', 'siaga', 'bahaya', 'normal'],
      i: 0,
      n: 0,
    };

    this.log({
      category: 'OPERATOR',
      title: 'Skenario insiden contoh dimulai',
      detail: 'Air naik → Waspada → Siaga → Bahaya → sirene → pemulihan',
      station: null,
    });

    this.setScenario('light');
  }

  tick() {
    const state = this.s;

    if (!state.running) return;

    state.tick++;

    state.stations.forEach((station, index) => {
      if (!station.online) return;

      // Menunggu giliran propagasi dari hulu ke hilir.
      // <= memastikan jeda benar-benar terjadi setelah stasiun sebelumnya.
      if (this.propagation) {
        const delay = this.propagation.delays[station.id] ?? 0;
        const elapsed = state.tick - this.propagation.startTick;

        if (elapsed <= delay) return;
      }

      const targetLevel = state.target.L[index];
      const targetRain = state.target.R[index];

      const nextLevel = Math.max(
        0,
        station.level +
        (targetLevel - station.level) *
        (state.target.rate ?? 0.08) +
        (Math.random() - 0.5) * 0.6
      );

      const rawRise = station.skipRise
        ? 0
        : (nextLevel - station.level) * 12;

      station.skipRise = false;

      station.rise =
        0.6 * (station.rise || 0) + 0.4 * rawRise;

      station.level = nextLevel;

      station.rain = Math.max(
        0,
        station.rain +
        (targetRain - station.rain) * 0.4 +
        (Math.random() - 0.5) * 3
      );

      station.updated = now();
    });

    const row = {
      t: format(new Date(), 'HH:mm:ss'),
    };

    state.stations.forEach((station) => {
      row[station.code] = station.online
        ? +station.level.toFixed(1)
        : null;

      row[`r${station.code}`] = station.online
        ? +station.rain.toFixed(1)
        : null;
    });

    state.history = [...state.history, row].slice(-40);

    const tickTimestamp = now();

    db.addReadings(
      state.stations
        .filter((station) => station.online)
        .map((station) => ({
          ts: tickTimestamp,
          station: station.id,
          level: +station.level.toFixed(1),
          rain: +station.rain.toFixed(1),
          rise: +station.rise.toFixed(1),
        }))
    );

    if (state.tick % 5 === 0) {
      this.log({
        category: 'ENV',
        title: 'Snapshot lingkungan',
        detail: state.stations
          .map((station) =>
            `${station.code}: ${station.online
              ? `${station.level.toFixed(0)} cm / ${station.rain.toFixed(0)} mm/j`
              : 'OFFLINE'
            }`
          )
          .join(' | '),
        station: null,
      });
    }

    if (this.script && ++this.script.n % 8 === 0) {
      const nextScenario = this.script.steps[++this.script.i];

      if (nextScenario) {
        this.setScenario(nextScenario);
      } else {
        this.script = null;
        this.propagation = null;

        this.log({
          category: 'OPERATOR',
          title: 'Skenario insiden contoh selesai',
          detail: '',
          station: null,
        });
      }
    }

    this.evaluate(true);
    this.emit();
  }

  evaluate(hold = false) {
    const state = this.s;
    const raw = assessAll(state.stations, state.thresholds);

    const per = raw.per.map((result, index) => {
      const station = state.stations[index];
      const currentIndex = LEVELS.indexOf(station.risk);

      // Anti-flapping: status turun harus bertahan 3 tick.
      if (
        hold &&
        result.idx >= 0 &&
        currentIndex >= 0 &&
        result.idx < currentIndex
      ) {
        station.down = (station.down || 0) + 1;

        if (station.down < 3) {
          return {
            idx: currentIndex,
            level: station.risk,
            reasons: [
              ...result.reasons,
              'Penurunan status menunggu konfirmasi (anti-flapping)',
            ],
          };
        }
      }

      station.down = 0;
      return result;
    });

    state.stations.forEach((station, index) => {
      if (station.risk !== per[index].level) {
        this.log({
          category: 'STATUS',
          title: `Status ${station.name}: ${station.risk} → ${per[index].level}`,
          detail: per[index].reasons.join('; '),
          station: station.id,
        });

        station.risk = per[index].level;
      }

      station.reasons = per[index].reasons;
    });

    const region = summarize(per, state.stations);
    state.region = region;

    if (region.blind) {
      if (!state.blind) {
        state.blind = true;

        this.log({
          category: 'DEVICE',
          title: 'Semua sensor offline — status wilayah tidak dapat ditentukan',
          detail: 'Tidak ada peringatan baru dibuat selama data tidak tersedia',
          station: null,
        });
      }

      return;
    }

    state.blind = false;

    if (region.idx !== state.regionIdx) {
      const previous = LEVELS[state.regionIdx];
      const isRising = region.idx > state.regionIdx;

      state.regionIdx = region.idx;

      const alert = {
        id: 'AL-' + Date.now() + '-' + region.idx,
        ts: now(),
        level: region.level,
        from: previous,
        location: 'Wilayah demo FLOWSAFE',
        desc: region.reasons.join('; '),
        action: ACTION[region.level],
        source: 'SIMULATION',
      };

      db.addAlert(alert);
      state.alerts = [alert, ...state.alerts].slice(0, 30);

      this.log({
        category: 'ALERT',
        title: `Peringatan: ${previous} → ${region.level}`,
        detail: alert.desc,
        station: null,
      });

      if (region.idx === 3 && isRising) {
        this.activateSiren('otomatis (status BAHAYA)');
      }

      if (
        region.idx <= 1 &&
        state.siren.active &&
        String(state.siren.by).startsWith('otomatis')
      ) {
        this.stopSiren('otomatis (status turun)');
      }
    }
  }
}

const engine = new Engine();

engine.evaluate();
engine.emit();

export default engine;

if (import.meta.hot) {
  import.meta.hot.dispose(() => clearInterval(engine.timer));
}
