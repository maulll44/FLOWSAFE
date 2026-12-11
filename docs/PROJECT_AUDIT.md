# Audit Menyeluruh Proyek FLOWSAFE

Tanggal audit: 2026-12-09  
Scope: Pemeriksaan struktur folder, file, implementasi aktual, pengujian, perbandingan 7 struktur data wajib, dan rencana pengerjaan berisiko paling rendah (tanpa mengubah kode aplikasi).

---

## 1. Ringkasan Eksekutif

Proyek **FLOWSAFE** di direktori `flowsafe/` saat ini berada pada **kondisi transisi**: sebagian besar struktur dasar Fase 1 (8 stasiun) dan purwarupa Fase 2–3 (peta SVG fiktif & `mapEngine.js`) sudah ada, **namun** terdapat beberapa ketidaksinkronan antarmodul, fitur yang belum lengkap sesuai spesifikasi Revisi v2, serta penambahan modul autentikasi & dashboard warga (`Login`, `UserManagement`, `CitizenPage`) yang berada di luar lingkup Revisi v2.

Temuan penting dari pembacaan kode aktual:
- **Belum ada eksekusi perintah terminal di lingkungan audit ini** karena `powershell` tidak ditemukan di `%PATH%` sandbox; seluruh temuan di bawah diverifikasi langsung melalui pembacaan isi file sumber dan file uji.
- **Bug sinkronisasi antarfile yang terdeteksi**:
  1. `src/pages/LiveMonitoring.jsx` (baris 208–220) mengirim `stationStatuses` dalam bentuk objek `{ status, online }`, sedangkan `src/components/map/FictionalMap.jsx` (baris 351) memanggil `severity(stationStatuses[station.id] ?? 'NORMAL')` yang mengharapkan string. Akibatnya semua sensor di peta `LiveMonitoring` terbaca `"[OBJECT OBJECT]"` dan jatuh ke warna `NORMAL`.
  2. `src/pages/BlackBox.jsx` (baris 24) masih menggunakan daftar lokasi hard-coded lama `['FS-ST-A01', 'FS-ST-B01', 'FS-ST-C01']`, sehingga filter stasiun tidak cocok dengan ID stasiun aktif `S01`–`S08`.
  3. `tests/engine.test.mjs` (baris 112 & 119) masih mencari pola `/Sungai A/` pada log `STATUS`, padahal nama stasiun sekarang `Stasiun 01 — Hulu` (`S01`).
  4. `src/services/supabaseClient.js` (baris 7–11) melempar `Error` saat modul dimuat jika `VITE_SUPABASE_URL` atau `VITE_SUPABASE_ANON_KEY` kosong, yang berpotensi membuat aplikasi gagal jalan dalam mode demo (`localStorage`) ketika env belum diisi.
  5. `package.json` masih mencantumkan `leaflet` (`^1.9.4`) dan `react-leaflet` (`^4.2.1`) meskipun peta sudah beralih ke SVG.

---

## 2. Audit Struktur Folder, File, dan Implementasi Aktual

### 2.1 Konfigurasi & Root Proyek
| File | Kondisi Aktual | Keterangan / Kesenjangan |
|---|---|---|
| `package.json` | Ada, `type: module`, React 18, Vite 6, Tailwind 4, `@supabase/supabase-js` | `leaflet` & `react-leaflet` belum dihapus; script `npm test` dan `db:seed:sql` belum ada. |
| `README.md` | Masih versi lama | Masih menyebut Interactive Map belum ada dan menyebut 17 uji (`engine.test.mjs` kini punya 18 uji). |
| `.gitignore` | Ada (`node_modules/`, `dist/`, `.env`, `.env.local`, `.env.*`, `!.env.example`) | `.env.example` belum dibuat. |
| `index.html` | Ada, `lang="id"`, judul FLOWSAFE | Sesuai. |
| `citizen-page-review.txt` | File teks draf review komponen `CitizenPage` | Berada di root proyek; bukan bagian runtime aplikasi. |

### 2.2 Services & Data (`src/services/`, `src/data/`, `src/utils/`)
| File | Kondisi Aktual | Kesenjangan terhadap Revisi v2 |
|---|---|---|
| `src/services/simulationEngine.js` | **789 baris**. Sudah memakai `SCHEMA_VERSION = 2`, 8 stasiun (`S01`–`S08`), 9 skenario (termasuk `middle`), propagasi hulu→hilir bertahap (`buildPropagationDelays`), migrasi state lama tanpa menghapus Black Box. | `BASE` masih didefinisikan lokal (belum impor dari `mapData.js`); sirene masih **satu objek global** (`siren: { active, since, by }`), belum per sirene/pemukiman; log belum memiliki field `code`, `entity_id`, maupun kategori `EVAC`. |
| `src/services/riskEngine.js` | **104 baris**. `assessAll` sudah mengurutkan berdasarkan `station.order`; threshold default tetap (`150/200/250`, `20/40/60`, `40/80/150`). | Sudah sesuai target Fase 1. |
| `src/services/databaseService.js` | **20 baris**. Masih sinkron penuh memakai `localStorage`. | Belum ada pemisahan `localAdapter` & `supabaseAdapter`, belum async, belum ada write queue/outbox (`flowsafe:outbox`), dan ID Black Box masih `BB-` + `l.length + 1` (rawan bentrok). |
| `src/services/supabaseClient.js` | **23 baris**. Membuat client `@supabase/supabase-js`. | Melempar `Error` jika env kosong; menghalangi fallback otomatis ke `localStorage`. |
| `src/data/mapData.js` | **220 baris**. Sudah memuat `RIVER_PATH`, `STATION_LOCATIONS` (8), `SETTLEMENTS` (5), `SIRENS` (6), `MONITORING_POSTS` (3), `RISK_ZONES` (7), `ROAD_GRAPH` (13 node, 20 edge), `ROADS`, `BRIDGES` (2), `EVACUATION_POINTS` (3), `EVACUATION_ROUTES` (5). | Belum ada `population`, `centroid`, `exitNode` di `SETTLEMENTS`; belum ada `radius` di `SIRENS`; `RISK_ZONES` masih poligon statis dengan `level` hard-coded (belum `stationIds`, `lowland`, `reach`); `ROAD_GRAPH.edges` belum punya `kind`, `path`, `length`; pos pantau & titik evakuasi masih dipisah; penamaan belum memakai "Desa Tirtamulya" / "Sungai Kalimening". |
| `src/services/mapEngine.js` | **655 baris**. Fungsi murni: `computeZoneRisks`, `computeSettlementStatus`, `computeRoadSafety`, `findPath` (Dijkstra), `computeEvacuationRoutes`, `buildMapNarrative`, `ROUTE_VISIBLE_FROM = 'BAHAYA'`. | Zona masih dipetakan ke 1 stasiun terdekat (`getNearestStation`), bukan 2 stasiun ruas sungai; status pemukiman memakai `getNearestZone(center)`, bukan jarak titik-ke-polyline terhadap `reach[L]`; jembatan belum memakai aturan `BRIDGE_CLOSED_AT = 'SIAGA'`; belum ada pengecekan kapasitas posko. |
| `src/utils/investigation.js` | **119 baris**. Sudah menghapus `charAt(6)` dan mengelompokkan `S01`–`S08` dengan `Map`. | Belum memakai field `code` terstruktur dan belum menghitung metrik per sirene/pemukiman. |
| `src/utils/levels.js` & `src/utils/csv.js` | Lengkap & bersih. | Formula CSV injection escape sudah ada. |

### 2.3 Komponen Peta, Halaman, & Konteks
| File | Kondisi Aktual | Kesenjangan |
|---|---|---|
| `src/components/map/FictionalMap.jsx` | **391 baris**. SVG 1000×640, interaktif klik per elemen, toggle layer, label PETA FIKTIF & SIMULATION. | Zona risiko selalu tampil; tidak ada cincin jangkauan sirene, angka tinggi air di label sensor, panah utara/skala fiktif, atau penanganan `prefers-reduced-motion`. |
| `src/components/map/MapLegend.jsx` | **31 baris**. Menampilkan warna status + garis sungai/rute. | Masih mengandalkan warna saja (belum pakai pembeda bentuk/pola untuk buta warna). |
| `src/components/map/MapInfoPanel.jsx` | **118 baris**. Menampilkan detail item terpilih. | Masih menampilkan catatan bahwa sirene mengikuti status global. |
| `src/pages/LiveMonitoring.jsx` | **688 baris**. Sudah bebas Leaflet, memakai `FictionalMap` dan `mapEngine`. | Bug format `stationStatuses` (objek vs string); grafik hanya menampilkan nilai maksimum `S01`–`S08` (belum ada pemilih stasiun & tabel 8 sensor lengkap). |
| `src/pages/Dashboard.jsx` | **369 baris**. `SERIES` sudah 8 stasiun. | Belum ada chip pemilih stasiun, ringkasan sirene aktif `x/6` & pemukiman terdampak `x/5`, dan kartu peta mini. |
| `src/pages/DeviceSimulation.jsx` | **39 baris**. Grid 8 stasiun & 9 skenario. | Kontrol sirene masih tunggal (belum per sirene + tombol matikan semua). |
| `src/pages/BlackBox.jsx` | **37 baris**. Sinkron `getLogs()`. | `CATS` belum punya `EVAC`; filter lokasi masih `FS-ST-A01..C01`; belum ada paginasi & filter `entity_id`. |
| `src/pages/Investigation.jsx` | **282 baris**. Grafik 8 stasiun + metrik global. | Belum ada tabel waktu respons per sirene/pemukiman dan belum async. |
| `src/pages/RiskAnalysis.jsx` | **54 baris**. Menampilkan 8 stasiun dan editor threshold. | Sudah sesuai. |
| `src/App.jsx`, `AuthContext.jsx`, `Login.jsx`, `UserManagement.jsx` | Implementasi autentikasi Supabase + `CitizenPage` di `App.jsx` (2809 baris). | **Di luar lingkup Revisi v2** (Bagian 3 & 9 instruksi utama secara eksplisit mengecualikan login/role; `CitizenPage` juga masih memakai `s.siren?.active` dan `settlementStationMap` hard-coded). |

### 2.4 Pengujian & Database
| File | Kondisi Aktual | Keterangan |
|---|---|---|
| `tests/engine.test.mjs` | **394 baris**, 18 skenario uji. | Uji #7 memakai regex `/Sungai A/` yang tidak cocok dengan nama stasiun v2; belum menguji sirene per pemukiman. |
| `tests/map.test.mjs` | **246 baris**, 11 skenario uji validasi `mapData.js`. | Memeriksa 8 stasiun, 5 pemukiman, 6 sirene di dalam polygon & ≥50 unit dari sungai, 3 pos ≥120 unit & di luar zona BAHAYA, konektivitas graf jalan via BFS, dan keunikan ID. |
| `tests/mapEngine.test.mjs` | **Belum ada**. | Wajib dibuat di Fase 3 (termasuk uji penutupan jembatan & kasus `NO_ROUTE`). |
| `supabase/migrations/0001_init.sql` | **Belum ada**. | Skema SQL, RLS, dan trigger append-only `blackbox_logs` belum dibuat. |
| `scripts/generate-seed.mjs` | **Belum ada**. | Generator `supabase/seed.sql` dari `mapData.js` belum dibuat. |

---

## 3. Perbandingan Tujuh Struktur Data Wajib vs Implementasi Aktual

Tabel berikut membedakan secara tegas antara **implementasi struktur data manual yang benar-benar dipakai secara algoritmik** dan **fitur yang sekadar menyerupai struktur data (memakai array/objek bawaan JavaScript)**.

| # | Struktur Data Wajib | Kategori di Kode Aktual | Kondisi Implementasi Aktual & Lokasi | Penilaian Kesenjangan |
|---|---|---|---|---|
| 1 | **Array / List** | **Digunakan secara ekstensif (bawaan JS)** | Dipakai sebagai struktur utama koleksi statis & dinamis: `BASE` (`simulationEngine.js:14`), `STATIONS`/`SETTLEMENTS`/`SIRENS` (`mapData.js`), `history` dibatasi `.slice(-40)` (`simulationEngine.js:616`), `alerts` `.slice(0, 30)` (`simulationEngine.js:756`), `readings` `.slice(-6000)` (`databaseService.js:16`). | Sudah digunakan nyata, meski belum ada pembungkusan ADT List khusus (memakai `Array` JS standar). |
| 2 | **Stack (LIFO)** | **Sekadar menyerupai** | Tidak ada implementasi kelas/modul `Stack` (`push`/`pop`/`peek`) untuk LIFO. Pola yang menyerupai LIFO hanya: `alerts` dan `recent` yang menyisipkan item terbaru di depan (`[record, ...this.s.recent].slice(0, 12)` di `simulationEngine.js:247`), `.reverse()` di `BlackBox.jsx:12`, serta `path.unshift(current)` saat rekonstruksi jalur Dijkstra di `mapEngine.js:455`. | **Bukan implementasi Stack manual**: tidak ada operasi `pop` atau alur LIFO sejati (mis. undo threshold/simulasi). |
| 3 | **Queue (FIFO)** | **Campuran: 1 implementasi manual di test, aplikasi belum ada** | • **Implementasi manual digunakan di test**: `tests/map.test.mjs:193-204` memakai `queue = [nodes[0].id]` dengan `queue.shift()` dan `queue.push(next)` untuk traversal BFS konektivitas graf jalan.<br>• **Sekadar menyerupai di aplikasi**: `appendLog` memakai `l.push(rec)` (`databaseService.js:13`), `addReadings` memakai append + `slice(-6000)` (bounded buffer).<br>• **Belum ada**: Antrean tulis DB (`writeQueue`) dan `outbox` (`flowsafe:outbox`) untuk Fase 4 belum diimplementasikan. | Di kode produksi aplikasi, **belum ada Queue FIFO nyata**. Antrean tulis DB & outbox pada Fase 4 adalah tempat paling natural untuk implementasi Queue FIFO manual. |
| 4 | **Linked List** | **Sekadar menyerupai** | Tidak ada implementasi node (`{ value, next, prev }`) atau `LinkedList` manual. Relasi hulu→hilir sungai diwakili oleh properti angka `order: 1..8` yang diurutkan dengan `.sort()` di `riskEngine.js:70-75`, lalu diakses lewat indeks array `orderedIndexes[i - 1]` (`riskEngine.js:78-80`). | **Hanya menyerupai secara konseptual** (urutan berantai sungai), tetapi diimplementasikan sebagai sorted array, bukan Linked List. |
| 5 | **Hash Table / Map / Set** | **Implementasi nyata (bawaan ES6 `Map`/`Set` & lookup object)** | • `new Set()` untuk `listeners` (`simulationEngine.js:136`), `visited` pada Dijkstra (`mapEngine.js:374`), `visited` BFS & cek duplikasi ID (`tests/map.test.mjs:192,243`).<br>• `new Map()` untuk `grouped` timestamp di `investigation.js:79`, `safetyById`/`distances`/`previous` di `mapEngine.js:368-373`, dan `adjacency` di `tests/map.test.mjs:182`.<br>• Lookup objek (`Object.fromEntries`) untuk `zoneStatuses`, `settlementStatuses`, `nodeById`. | Digunakan secara nyata dan tepat sasaran untuk kompleksitas $O(1)$ rata-rata, meski memakai `Map`/`Set` bawaan JS (bukan fungsi hash manual). |
| 6 | **Tree (Hierarki)** | **Sekadar menyerupai** | Tidak ada struktur data `TreeNode` (`children`, traversal DFS/BFS pohon). Hubungan hierarkis hanya tersirat lewat foreign key datar: Wilayah → 7 Zona (`RISK_ZONES`) → 5 Pemukiman (`SETTLEMENTS`) → 6 Sirene (`SIRENS` dengan `settlementId`), dan pohon komponen React (`App.jsx` → Pages → Map). | **Hanya menyerupai secara domain** (hierarki wilayah & UI), belum ada struktur data Tree maupun traversal pohon eksplisit. |
| 7 | **Graph (Graf)** | **Implementasi manual yang benar-benar digunakan** | • **Representasi Graf**: `ROAD_GRAPH = { nodes, edges }` di `mapData.js:122-160` (13 simpul, 20 sisi tak berarah).<br>• **Algoritma Graf Manual di Aplikasi**: `findPath(startId, endId, roadSafety)` di `src/services/mapEngine.js:351-478` mengimplementasikan **algoritma Dijkstra secara manual** menggunakan `distances` (`Map`), `previous` (`Map`), `visited` (`Set`), penalti sisi berisiko (`+10000`), dan pemblokiran sisi `CLOSED`.<br>• **Algoritma Graf Manual di Test**: BFS konektivitas graf di `tests/map.test.mjs:176-211` menggunakan `adjacency` list dan `queue`. | **Implementasi manual paling matang** di proyek ini. Catatan: `findPath` melakukan linear scan node untuk mencari jarak minimum ($O(V^2)$) alih-alih Priority Queue/Min-Heap, yang masih memadai untuk 13 node namun bisa ditingkatkan bila perlu. |

---

## 4. Rencana Pengerjaan dengan Risiko Paling Rendah

Prinsip minimasi risiko:
1. **Perbaiki sinkronisasi yang rusak lebih dulu** sebelum menambah fitur baru agar perilaku saat ini dapat diverifikasi dengan bersih.
2. **Jangan menyentuh modul di luar lingkup** (`AuthContext`, `Login`, `UserManagement`, `CitizenPage`) kecuali jika menyebabkan error kompilasi atau runtime pada alur utama, sehingga risiko regresi pada fitur yang sudah ada tetap nol.
3. **Pertahankan kontrak data Black Box (`append-only`)** di setiap tahap: migrasi tidak boleh menghapus log lama.
4. **Validasi per fase** dengan `npm run test:engine`, `node tests/map.test.mjs`, dan `npm run build` sebelum melangkah ke fase berikutnya.

### Tahap 0 — Stabilisasi Cepat (Risiko Sangat Rendah)
- Perbaiki bug format `stationStatuses` antara `LiveMonitoring.jsx` dan `FictionalMap.jsx` agar status 8 sensor tampil akurat di peta.
- Perbaiki filter stasiun di `BlackBox.jsx` dari `FS-ST-A01..C01` menjadi `S01`–`S08` (ambil dinamis dari daftar stasiun).
- Perbaiki `tests/engine.test.mjs` uji #7 (`/Sungai A/` → cocok dengan nama stasiun baru `Stasiun 01` / `S01`).
- Tambahkan fallback aman di `supabaseClient.js` (kembalikan `null` bila env belum diisi, bukan `throw new Error` saat import) agar mode demo `localStorage` tidak crash.

### Tahap 1 — Penyelarasan Sumber Kebenaran (Fase 1 Finalisasi)
- Jadikan `src/data/mapData.js` sebagai satu-satunya sumber master `STATIONS` (`S01`–`S08`) dan impor dari `simulationEngine.js` (hapus duplikasi `BASE`).
- Verifikasi: `npm run test:engine` lulus 100% dan `npm run build` bersih.

### Tahap 2 — Penyempurnaan Data & Komponen Peta Fiksi (Fase 2 Finalisasi)
- Lengkapi `mapData.js`: `population`, `centroid`, `exitNode` pada `SETTLEMENTS`; `radius` pada `SIRENS`; `stationIds`, `lowland`, `reach` pada `FLOOD_ZONES`; `kind`, `path`, `length` pada `ROAD_EDGES`; `capacity` & `nodeId` pada `POSTS`.
- Perbarui `FictionalMap.jsx` dan `MapLegend.jsx`: tambahkan judul "Desa Tirtamulya — Sungai Kalimening", panah utara, skala fiktif, cincin jangkauan sirene, angka tinggi air di label sensor, pembeda bentuk/pola garis untuk buta warna, dan hormati `prefers-reduced-motion`.
- Sesuaikan `tests/map.test.mjs` agar memvalidasi seluruh aturan baru dan pastikan lulus.

### Tahap 3 — Logika Status Wilayah, Sirene Per Pemukiman, & Black Box `EVAC` (Fase 3)
- Perbarui `mapEngine.js`:
  - `computeZoneRisks`: ambil risiko maksimum dari dua stasiun ujung ruas sungai (`stationIds`).
  - `computeSettlementStatus`: uji jarak titik-ke-polyline (sudut + centroid polygon) terhadap `reach[L]`.
  - `computeRoadSafety`: terapkan `BRIDGE_CLOSED_AT = 'SIAGA'` pada jembatan.
  - `computeEvacuationRoutes`: tambahkan cek kapasitas posko dan pertahankan Dijkstra untuk rute alternatif/`NO_ROUTE`.
  - `buildMapNarrative`: hasilkan kalimat narasi spesifik yang menyebut pemukiman terdampak dan posko tujuan.
- Ubah `simulationEngine.js` dari `siren` tunggal menjadi `sirens: { [sirenId]: { active, since, by } }` yang otomatis menyala hanya di pemukiman berstatus `BAHAYA` (dan update banner di `App.jsx`).
- Tambahkan kategori `EVAC` dan field `code` + `entity_id` pada Black Box; perbarui `investigate()` dengan fallback pencocokan judul untuk log lama.
- Buat `tests/mapEngine.test.mjs` (menguji propagasi zona, penutupan jembatan → rute alternatif, dan `NO_ROUTE`).

### Tahap 4 — Lapisan Database Supabase & Outbox (Fase 4)
- Refactor `databaseService.js` menjadi antarmuka async dengan dua adapter (`localAdapter` dan `supabaseAdapter`) yang dipilih otomatis berdasarkan ketersediaan env.
- Implementasikan **Queue FIFO** untuk antrean tulis DB dan `flowsafe:outbox` di `localStorage` dengan UUID client-side serta `on conflict do nothing`.
- Buat `supabase/migrations/0001_init.sql` (tabel master, `readings`, `alerts`, `blackbox_logs`, `app_settings`, RLS, dan trigger `blackbox_block_mutation` untuk mencegah `UPDATE`/`DELETE`/`TRUNCATE`).
- Buat `scripts/generate-seed.mjs` (`npm run db:seed:sql`) dan `.env.example`.

### Tahap 5 — Integrasi Halaman, Hapus Leaflet, & Dokumentasi (Fase 5)
- Integrasikan kontrol per sirene di `DeviceSimulation.jsx`, chip pemilih stasiun + peta mini di `Dashboard.jsx`, tabel 8 sensor & pemilih grafik di `LiveMonitoring.jsx`, paginasi + filter `entity_id` + `EVAC` di `BlackBox.jsx`, serta waktu respons per sirene di `Investigation.jsx`.
- Hapus `leaflet` dan `react-leaflet` dari `package.json`, tambahkan script `npm test` yang menjalankan `engine.test.mjs`, `map.test.mjs`, dan `mapEngine.test.mjs`.
- Perbarui `README.md` (alur data terbaru, struktur folder, panduan setup Supabase, dan batasan prototipe).
