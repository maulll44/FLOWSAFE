# Daftar Test Case FLOWSAFE

> **Catatan Kejujuran Pengujian:** Kolom *Hasil Aktual* diisi berdasarkan eksekusi langsung perintah pengujian. Sebelum perintah dijalankan di terminal target, status dicatat sebagai **Belum Dijalankan di Sesi Ini**.

## A. Uji Engine & Integrasi (`tests/engine.test.mjs`)
| ID | Skenario Uji | Input / Aksi | Ekspektasi | Hasil Aktual |
|---|---|---|---|---|
| TC-E01 | Kondisi normal stabil | `run(40)` pada skenario `normal` | Status wilayah `NORMAL`, 0 alert, 0 log `STATUS` | Belum dijalankan di sesi ini |
| TC-E02 | Hujan deras → WASPADA | `setScenario('heavy')`, `run(20)` | Status wilayah `WASPADA`, 1 alert `NORMAL → WASPADA` | Belum dijalankan di sesi ini |
| TC-E03 | Siaga → SIAGA | `setScenario('siaga')`, `run(25)` | Status wilayah `SIAGA`, 1 alert `→ SIAGA` | Belum dijalankan di sesi ini |
| TC-E04 | Air naik cepat → BAHAYA + sirene | `setScenario('rapid')`, `run(3)` | Status `BAHAYA`, `siren.active === true`, pemicu otomatis | Belum dijalankan di sesi ini |
| TC-E05 | Stabil di BAHAYA | `run(20)` saat sudah `BAHAYA` | Tidak ada notifikasi alert berulang | Belum dijalankan di sesi ini |
| TC-E06 | Kontrol sirene manual & idempoten | `stopSiren` 2x, `activateSiren` 2x | Hanya 1 log stop dan 1 log aktivasi tambahan | Belum dijalankan di sesi ini |
| TC-E07 | Pemulihan anti-flapping | `setScenario('normal')`, `run(60)` | Status pulih ke `NORMAL`, sirene manual tetap aktif | Belum dijalankan di sesi ini |
| TC-E08 | Sirene otomatis berhenti | `bahaya` → `normal`, `run(60)` | `siren.active === false` saat status turun | Belum dijalankan di sesi ini |
| TC-E09 | Input manual & debounce log | `setManual(0, {level:160/210/260})` | Status naik segera, hanya 1 log `OPERATOR` setelah 1 detik | Belum dijalankan di sesi ini |
| TC-E10 | Satu sensor offline (`S08`) | `setScenario('sensor')`, `run(3)` | `S08` `OFFLINE`, wilayah tetap dihitung dari `S01`–`S07` | Belum dijalankan di sesi ini |
| TC-E11 | Internet terputus lalu pulih | `setScenario('internet')` → `'light'` | Wilayah `OFFLINE` tanpa alert palsu, lalu pulih | Belum dijalankan di sesi ini |
| TC-E12 | Reset simulasi | `engine.reset()` saat `BAHAYA` | Sirene berhenti, log Black Box lama tetap utuh | Belum dijalankan di sesi ini |
| TC-E13 | Black Box append-only | Inspeksi seluruh rekaman `logs()` | ID unik berurutan, `source === 'SIMULATION'` | Belum dijalankan di sesi ini |
| TC-E14 | Persistensi state | Import ulang `simulationEngine.js?reload` | `logCount` dan `tick` sama | Belum dijalankan di sesi ini |
| TC-E15 | Skenario insiden → Investigation | `runIncidentScenario()`, `run(120)` | Seluruh tahap tercatat & metrik respons terhitung | Belum dijalankan di sesi ini |
| TC-E16 | Filter periode Investigation | `investigate(all, [], mid, '9999')` | Jumlah log terfilter berada di antara `0` dan `all.length` | Belum dijalankan di sesi ini |
| TC-E17 | Escape CSV & anti-formula | `toCsv` dengan `=HYPERLINK(...)` dan kutip | Diawali `'`, kutip ter-escape `""` | Belum dijalankan di sesi ini |
| TC-E18 | Propagasi banjir S01–S08 | `setScenario('rapid')`, `tick` 1..11 | Stasiun naik bertahap sesuai jadwal jeda 1–2 tick | Belum dijalankan di sesi ini |
| TC-E19 | **Stack** undo konfigurasi | `setThresholds(...)` → `undoConfig()` | Threshold kembali ke awal, Black Box tetap append-only | Belum dijalankan di sesi ini |
| TC-E20 | **Queue & LinkedList** laporan warga | `submitCitizenReport` (2x) → `processNext` → `resolve` | Urutan FIFO terjaga di Queue, lalu pindah ke LinkedList & terhapus | Belum dijalankan di sesi ini |
| TC-E21 | **Graph & Tree** `mapEngine` | `computeEvacuationRoutes` + `buildRegionHierarchyTree` | 5 rute evakuasi valid & pencarian `SR01` di Tree berhasil | Belum dijalankan di sesi ini |

## B. Uji Peta Fiksi (`tests/map.test.mjs`)
- Memvalidasi 8 stasiun (`S01`–`S08`), 5 permukiman poligon valid, 6 sirene di dalam poligon permukiman & ≥ 50 unit dari sungai, 3 pos ≥ 120 unit dari sungai & di luar zona `BAHAYA`, 7 zona risiko, 2 jembatan dengan referensi jalan valid, konektivitas seluruh graf jalan (BFS), validitas rute evakuasi, dan keunikan seluruh ID.

## C. Unit Test Struktur Data Manual (`tests/dataStructures.test.mjs`)
- Menguji seluruh operasi dan *edge case* pada `Stack`, `Queue`, `LinkedList`, `Tree`, `Graph`, dan `recursiveTraversal`.
