
// Uji logika end-to-end (engine → risk → alert → sirene → Black Box → investigasi).
// Jalankan: npm run test:engine

import assert from 'node:assert/strict';

const mem = new Map();

globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
};

const { default: engine } = await import('../src/services/simulationEngine.js');
const db = await import('../src/services/databaseService.js');
const { investigate } = await import('../src/utils/investigation.js');
const { toCsv } = await import('../src/utils/csv.js');
const mapEngine = await import('../src/services/mapEngine.js');

clearInterval(engine.timer);

let pass = 0;
let fail = 0;

const t = async (name, fn) => {
  try {
    await fn();
    pass++;
    console.log('PASS', name);
  } catch (e) {
    fail++;
    console.log('FAIL', name, '-', e.message);
  }
};

const run = (n) => {
  for (let i = 0; i < n; i++) engine.tick();
};

const S = () => engine.getSnapshot();
const logs = () => db.getLogs();

const count = (cat, re) =>
  logs().filter((l) => l.category === cat && re.test(l.title)).length;

// 1
await t('1 Kondisi normal: 40 tick stabil, tanpa peringatan/status palsu', () => {
  run(40);

  assert.equal(S().region.level, 'NORMAL');
  assert.equal(S().alerts.length, 0);
  assert.equal(count('STATUS', /./), 0);
});

// 2
await t('2 Hujan deras → WASPADA', () => {
  engine.setScenario('heavy');
  run(20);

  assert.equal(S().region.level, 'WASPADA');
  assert.equal(count('ALERT', /NORMAL → WASPADA/), 1);
});

// 3
await t('3 Siaga → SIAGA', () => {
  engine.setScenario('siaga');
  run(25);

  assert.equal(S().region.level, 'SIAGA');
  assert.equal(count('ALERT', /→ SIAGA/), 1);
});

// 4
await t('4 Air naik cepat → BAHAYA + sirene otomatis', () => {
  engine.setScenario('rapid');
  run(3);

  assert.equal(S().region.level, 'BAHAYA');
  assert.equal(S().siren.active, true);
  assert.match(S().siren.by, /otomatis/);
  assert.equal(count('ALERT', /Sirene SIMULASI aktif/), 1);
});

// 5
await t('5 Bahaya stabil: tidak ada notifikasi berulang', () => {
  engine.setScenario('bahaya');
  run(5);

  const n = S().alerts.length;

  run(20);

  assert.equal(S().alerts.length, n);
  assert.equal(S().region.level, 'BAHAYA');
});

// 6
await t('6 Sirene: stop manual, idempoten, aktivasi manual dicatat', () => {
  engine.stopSiren('operator (manual)');
  engine.stopSiren('operator (manual)');

  assert.equal(count('ALERT', /berhenti/), 1);

  engine.activateSiren('operator (manual)');
  engine.activateSiren('operator (manual)');

  assert.equal(count('ALERT', /aktif/), 2);
  assert.equal(S().siren.active, true);
});

// 7
await t('7 Pemulihan: tanpa flapping, sirene manual tidak dimatikan otomatis', () => {
  const before = count('STATUS', /Stasiun 01/);

  engine.setScenario('normal');
  run(60);

  assert.equal(S().region.level, 'NORMAL');
  assert.ok(
    count('STATUS', /Stasiun 01/) - before <= 5,
    'status S01 berubah terlalu sering'
  );
  assert.equal(S().siren.active, true);

  engine.stopSiren('operator (manual)');
});

// 8
await t('8 Sirene otomatis berhenti saat status turun', () => {
  engine.setScenario('bahaya');
  run(10);

  assert.ok(S().siren.active);

  engine.setScenario('normal');
  run(60);

  assert.equal(S().siren.active, false);

  assert.equal(
    count('ALERT', /otomatis \(status turun\)|berhenti/) >= 1,
    true
  );
});

// 9
await t('9 Manual: WASPADA/SIAGA/BAHAYA segera + 1 rekaman per rangkaian geseran', async () => {
  engine.reset();

  const n0 = count('OPERATOR', /Pengaturan manual/);

  engine.setManual(0, { level: 160 });
  assert.equal(S().region.level, 'WASPADA');

  engine.setManual(0, { level: 210 });
  assert.equal(S().region.level, 'SIAGA');

  engine.setManual(0, { level: 260 });
  assert.equal(S().region.level, 'BAHAYA');
  assert.ok(S().siren.active);

  await new Promise((r) => setTimeout(r, 1000));

  assert.equal(count('OPERATOR', /Pengaturan manual/) - n0, 1);
});

// 10
await t('10 Sensor offline: S08 tidak memperbarui data, status OFFLINE, wilayah tetap dihitung', () => {
  engine.reset();
  engine.setScenario('sensor');

  const station = () => S().stations.find((x) => x.id === 'S08');

  const updated = station().updated;
  const level = station().level;

  run(3);

  assert.equal(station().online, false);
  assert.equal(station().updated, updated);
  assert.equal(station().level, level);
  assert.equal(station().risk, 'OFFLINE');

  assert.notEqual(S().region.level, 'OFFLINE');
  assert.equal(count('DEVICE', /./) >= 1, true);
});

// 11
await t('11 Koneksi terputus: wilayah OFFLINE (bukan NORMAL), tanpa alert baru, lalu pulih', () => {
  engine.setScenario('internet');

  const n = S().alerts.length;

  run(3);

  assert.equal(S().region.level, 'OFFLINE');
  assert.equal(S().alerts.length, n);
  assert.ok(logs().some((l) => /Semua sensor offline/.test(l.title)));

  engine.setScenario('light');
  run(5);

  assert.ok(S().stations.every((x) => x.online));
  assert.notEqual(S().region.level, 'OFFLINE');
  assert.ok(logs().some((l) => /kembali online/.test(l.title)));
});

// 12
await t('12 Reset: Black Box utuh, direkam sebagai event, sirene dihentikan & dicatat', () => {
  engine.setScenario('bahaya');
  run(5);

  assert.ok(S().siren.active);

  const before = logs();
  const snap = JSON.stringify(before.slice(0, 30));

  engine.reset();

  assert.equal(S().siren.active, false);
  assert.ok(logs().length >= before.length + 2);
  assert.equal(JSON.stringify(logs().slice(0, 30)), snap);
  assert.ok(logs().some((l) => /di-reset/.test(l.title)));
  assert.equal(S().region.level, 'NORMAL');
});

// 13
await t('13 Append-only: ID unik berurutan, field wajib, penanda SIMULATION', () => {
  const l = logs();

  assert.equal(new Set(l.map((x) => x.id)).size, l.length);

  assert.ok(
    l.every(
      (x) =>
        x.id &&
        x.ts &&
        x.category &&
        x.title &&
        x.source === 'SIMULATION'
    )
  );
});

// 14
await t('14 Persistensi: instance baru (refresh) memuat state & log yang sama', async () => {
  const e2 = (
    await import('../src/services/simulationEngine.js?reload')
  ).default;

  clearInterval(e2.timer);

  assert.equal(e2.getSnapshot().logCount, logs().length);
  assert.equal(e2.getSnapshot().tick, S().tick);
});

// 15
await t('15 Skenario insiden → seluruh rantai ditemukan di Investigation', () => {
  engine.reset();
  engine.runIncidentScenario();

  run(120);

  const r = investigate(
    logs(),
    db.getReadings(),
    '0000',
    '9999'
  );

  const T = r.alerts.map((a) => a.title).join('|');

  for (const k of ['→ WASPADA', '→ SIAGA', '→ BAHAYA']) {
    assert.ok(T.includes(k), 'tidak ada ' + k);
  }

  assert.ok(
    r.sirens.some((x) => x.title.includes('aktif')) &&
    r.sirens.some((x) => x.title.includes('berhenti'))
  );

  assert.ok(
    r.operator.some((x) => /insiden contoh dimulai/.test(x.title))
  );

  assert.ok(r.chart.length > 50);
  assert.notEqual(r.metrics[2][1], '—');

  console.log('   metrik:', JSON.stringify(r.metrics));
});

// 16
await t('16 Investigation: filter periode memfilter rekaman', () => {
  const all = logs();
  const mid = all[Math.floor(all.length / 2)].ts;

  const r = investigate(all, [], mid, '9999');

  assert.ok(r.logs.length < all.length && r.logs.length > 0);
});

// 17
await t('17 CSV: escape koma/kutip/baris baru & netralisasi formula', () => {
  const c = toCsv([
    {
      id: 'X',
      ts: 't',
      category: 'C',
      station: null,
      title: '=HYPERLINK("x")',
      detail: 'a,"b"\nc',
      source: 'SIMULATION',
    },
  ]);

  assert.ok(c.includes("\"'=HYPERLINK(\"\"x\"\")\""));
  assert.ok(c.includes('"a,""b""\nc"'));
});

// 18
await t('18 Perambatan banjir: kenaikan air bergerak bertahap dari S01 sampai S08', () => {
  // Reset simulasi ke kondisi awal.
  engine.reset();

  // Hentikan timer otomatis agar pengujian berjalan deterministik.
  clearInterval(engine.timer);

  // Aktifkan skenario air naik cepat.
  engine.setScenario('rapid');

  // Simpan tinggi air awal semua stasiun.
  const initialLevels = Object.fromEntries(
    S().stations.map((station) => [
      station.id,
      station.level,
    ])
  );

  // Tick saat setiap stasiun mulai mengalami kenaikan.
  const expectedStartTick = {
    S01: 1,
    S02: 2,
    S03: 4,
    S04: 5,
    S05: 7,
    S06: 8,
    S07: 10,
    S08: 11,
  };

  // Jalankan simulasi selama 11 tick.
  for (let tick = 1; tick <= 11; tick++) {
    engine.tick();

    for (const [stationId, startTick] of Object.entries(
      expectedStartTick
    )) {
      const station = S().stations.find(
        (item) => item.id === stationId
      );

      assert.ok(
        station,
        `Stasiun ${stationId} tidak ditemukan`
      );

      if (tick < startTick) {
        assert.equal(
          station.level,
          initialLevels[stationId],
          `${stationId} seharusnya belum naik pada tick ${tick}`
        );
      } else {
        assert.notEqual(
          station.level,
          initialLevels[stationId],
          `${stationId} seharusnya sudah mulai naik pada tick ${tick}`
        );
      }
    }
  }

  console.log(
    '   Jadwal perambatan S01–S08 berhasil divalidasi.'
  );

  // Hentikan timer setelah pengujian.
  clearInterval(engine.timer);
});

// 19
await t('19 Stack undo konfigurasi: mengembalikan threshold & Black Box tetap append-only', () => {
  engine.reset();
  clearInterval(engine.timer);

  const initialThresholds = JSON.parse(JSON.stringify(S().thresholds));
  const logsBefore = logs().length;

  engine.setThresholds({
    level: [120, 180, 240],
    rain: [15, 35, 55],
    rise: [30, 70, 120],
  });

  assert.equal(S().canUndoConfig, true);
  assert.equal(S().undoDepth, 1);
  assert.deepEqual(S().thresholds.level, [120, 180, 240]);

  const undone = engine.undoConfig();
  assert.equal(undone, true);
  assert.deepEqual(S().thresholds, initialThresholds);
  assert.equal(S().canUndoConfig, false);
  assert.ok(logs().length >= logsBefore + 2);
  assert.ok(logs().some((l) => /Undo konfigurasi threshold/.test(l.title)));
});

// 20
await t('20 Queue & LinkedList laporan warga: enqueue FIFO -> dequeue ke active -> resolve', () => {
  const r1 = engine.submitCitizenReport({
    settlementId: 'K01',
    settlementName: 'Permukiman Hulu',
    description: 'Air mulai naik di tanggul',
  });
  const r2 = engine.submitCitizenReport({
    settlementId: 'K02',
    settlementName: 'Permukiman Utara',
    description: 'Genangan di jalan utama',
  });

  assert.ok(r1 && r2);
  assert.equal(S().queuedReportCount, 2);
  assert.equal(S().queuedReports[0].id, r1.id);

  const processed = engine.processNextCitizenReport();
  assert.equal(processed.id, r1.id);
  assert.equal(S().queuedReportCount, 1);
  assert.equal(S().activeReportCount, 1);
  assert.equal(S().activeReports[0].id, r1.id);

  const resolved = engine.resolveCitizenReport(r1.id);
  assert.equal(resolved.id, r1.id);
  assert.equal(S().activeReportCount, 0);
});

// 21
await t('21 Graph & Tree/Rekursif mapEngine: jalur evakuasi Dijkstra & hierarki wilayah', () => {
  engine.reset();
  clearInterval(engine.timer);
  engine.setScenario('bahaya');
  run(15);

  const zoneRisks = mapEngine.computeZoneRisks(S().stations, S().thresholds);
  const settlementStatuses = mapEngine.computeSettlementStatus(zoneRisks);
  const roadSafety = mapEngine.computeRoadSafety(zoneRisks);
  const routes = mapEngine.computeEvacuationRoutes(zoneRisks, roadSafety);

  assert.equal(zoneRisks.length, 7);
  assert.equal(settlementStatuses.length, 5);
  assert.equal(routes.length, 5);

  const tree = mapEngine.buildRegionHierarchyTree(zoneRisks, settlementStatuses, ['SR01']);
  const search = mapEngine.searchRegionHierarchy(tree, 'SR01');
  assert.equal(search.match?.id, 'SR01');
  assert.equal(search.match?.status, 'AKTIF');
  assert.ok(search.totalNodes > 10);
  assert.ok(search.leaves.length >= 6);
});

console.log(
  `\nHASIL: ${pass} lulus, ${fail} gagal, total log Black Box: ${logs().length}`
);

process.exit(fail ? 1 : 0);
