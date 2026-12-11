# FINAL AUDIT — Proyek FLOWSAFE

Tanggal audit: 2026-12-09  
Status: Audit akhir pasca 5 tahap pengerjaan (tanpa mengubah kode aplikasi pada sesi audit ini).

---

## 1. Fitur yang Benar-Benar Selesai

1. **Implementasi Manual 6 Modul Struktur Data (`src/structures/`)**:
   - `Stack.js`: LIFO (`push`, `pop`, `peek`, `isEmpty`, `size`, `clear`, `toArray`) dengan dokumentasi Big-O ($O(1)$ untuk operasi utama).
   - `Queue.js`: FIFO berbasis *linked nodes* (`head`/`tail`) sehingga `enqueue` dan `dequeue` berjalan $O(1)$ murni.
   - `LinkedList.js`: *Doubly Linked List* (`prev`/`next`, `head`/`tail`) dengan `append`, `prepend`, `insertAt`, `removeFirst`, `removeLast`, `removeBy`, `find`, `getAt`, `toArray`, `toArrayReverse`.
   - `Tree.js`: Pohon N-ary (`TreeNode`) dengan `setRoot`, `addChild`, `find`, `remove`, `traversePreOrder`, `traversePostOrder`, `traverseBFS` (memakai `Queue`), `getHeight`, `getPathTo`, `size`.
   - `Graph.js`: Graf berbobot berbasis *adjacency list* (`Map`) dengan `addVertex`, `addEdge`, `removeEdge`, `removeVertex`, `bfs`, `dfs`, `dijkstra` ($O(V^2 + E)$ dengan override bobot/blokir sisi), dan `isConnected`.
   - `recursiveTraversal.js`: `traverseTreePreOrder`, `traverseTreePostOrder`, `findInTreeRecursive`, `collectTreeLeaves`, `dfsGraphRecursive`, `findAllPathsRecursive`, `traverseLinkedListRecursive`.

2. **Integrasi Nyata ke Fitur Aplikasi**:
   - **Stack → Undo Konfigurasi**: `simulationEngine.js` (`configUndoStack`, `undoConfig()`) terhubung ke tombol **Undo konfigurasi** di `src/pages/RiskAnalysis.jsx`; setiap undo dicatat sebagai rekaman baru ke Black Box (append-only).
   - **Queue → Antrean Laporan Warga**: `simulationEngine.js` (`reportQueue`, `submitCitizenReport()`, `processNextCitizenReport()`) terhubung ke panel **Antrean laporan warga** di `src/pages/Dashboard.jsx` dengan persistensi di `databaseService.js`.
   - **Linked List → Daftar Laporan Aktif**: `simulationEngine.js` (`activeReports`, `resolveCitizenReport()`) terhubung ke panel **Daftar laporan aktif** di `src/pages/Dashboard.jsx`.
   - **Tree & Rekursif → Hierarki Wilayah**: `mapEngine.js` (`buildRegionHierarchyTree()`, `searchRegionHierarchy()`) terhubung ke panel **Penelusuran Hierarki Wilayah** di `src/pages/LiveMonitoring.jsx`.
   - **Graph → Jalur Evakuasi**: `mapEngine.js` (`buildRoadGraph()`, `findPath()`) menggunakan instance `Graph` dan `graph.dijkstra()` secara langsung.

3. **Halaman Data Structure Laboratory (`src/pages/DataStructureLab.jsx`)**:
   - Terdaftar pada navigasi (`Data structure lab`) dan rute `/structures` di `src/App.jsx`.
   - Mengeksekusi instance kelas & fungsi manual secara nyata (bukan dummy teks), lengkap dengan visualisasi interaktif, input/output, contoh data FLOWSAFE, tabel Big-O, kelebihan, dan keterbatasan.

4. **Unit Test, Benchmark, SQL, & Dokumentasi**:
   - `tests/dataStructures.test.mjs`, `tests/engine.test.mjs` (21 uji), `tests/map.test.mjs` (11 uji), `tests/benchmark.mjs`, dan skrip di `package.json`.
   - `supabase/migrations/0001_init.sql` (termasuk trigger append-only `blackbox_block_mutation`), `scripts/generate-seed.mjs`, `supabase/seed.sql`, `.env.example`.
   - `README.md`, `docs/PROJECT_AUDIT.md`, `docs/ARCHITECTURE.md`, `docs/BIG_O_ANALYSIS.md`, `docs/TEST_CASES.md`, `docs/DEMO_SCRIPT.md`, `docs/SCIENTIFIC_ARTICLE_DRAFT.md`, `docs/PRESENTATION_OUTLINE.md`.

---

## 2. Fitur yang Belum Selesai

1. **Adapter Async Supabase & Outbox di `databaseService.js`**: `src/services/databaseService.js` masih bekerja secara sinkron menggunakan `localStorage` saja (belum ada `supabaseAdapter` async dan antrean `flowsafe:outbox`).
2. **Sirene Per Pemukiman**: `simulationEngine.js` masih memakai satu state sirene global (`s.siren`), belum dipecah menjadi per sirene (`s.sirens: { [sirenId]: ... }`).
3. **Paginasi & Kategori `EVAC` di `BlackBox.jsx`**: `BlackBox.jsx` masih merender maksimal 300 baris dari `getLogs()` sinkron tanpa paginasi, filter `entity_id`, maupun kategori `EVAC`.
4. **Penghapusan Dependensi Lama**: `leaflet` (`^1.9.4`) dan `react-leaflet` (`^4.2.1`) masih tercantum di `package.json` meskipun tidak lagi dipakai.

---

## 3. Error dan Bug yang Ditemukan

1. **Crash Startup Tanpa `.env.local` (`src/services/supabaseClient.js:7-11`)**:
   - `supabaseClient.js` melempar `Error('Konfigurasi Supabase belum lengkap. Periksa file .env.local')` pada level modul. Karena `App.jsx` membungkus aplikasi dengan `AuthProvider` yang mengimpor `supabaseClient.js`, aplikasi akan gagal dimuat jika `.env.local` belum dikonfigurasi.
2. **Filter Stasiun Usang di `BlackBox.jsx` (`src/pages/BlackBox.jsx:24`)**:
   - Dropdown lokasi masih hard-coded `['FS-ST-A01', 'FS-ST-B01', 'FS-ST-C01']`, sehingga tidak cocok dengan ID stasiun aktif `S01`–`S08`.
3. **Pemetaan Statis di `CitizenPage` (`src/App.jsx:294`)**:
   - `settlementStationMap = [0, 1, 3, 6, 4]` masih memakai indeks array statis dan status sirene global `s.siren?.active`.

---

## 4. Hasil Pengujian Aktual

Percobaan eksekusi perintah `npm --prefix flowsafe test; npm --prefix flowsafe run build` pada sesi audit ini menghasilkan error lingkungan host:

```text
Command failed to run: exec: "c:\\Users\\ASUS\\Downloads\\flowsafe-fixed\\powershell": executable file not found in %PATH%.
```

**Status Aktual:**
- `npm test` (`engine.test.mjs`, `map.test.mjs`, `dataStructures.test.mjs`): **Belum dapat dijalankan di lingkungan sandbox ini**.
- `npm run bench` (`tests/benchmark.mjs`): **Belum dapat dijalankan di lingkungan sandbox ini**.
- `npm run build` (`vite build`): **Belum dapat dijalankan di lingkungan sandbox ini**.

> Tidak ada klaim kelulusan test/build sebelum perintah dijalankan dan diamati langsung di terminal lokal.

---

## 5. Risiko Keamanan

1. **Kebijakan RLS Permisif pada `0001_init.sql`**:
   - Kebijakan `for select using (true)` dan `for insert with check (true)` mengizinkan siapa pun yang memiliki `VITE_SUPABASE_ANON_KEY` untuk menulis ke `readings`, `alerts`, `blackbox_logs`, dan mengubah `app_settings` / `citizen_reports`. (Trigger `blackbox_block_mutation` tetap melindungi `blackbox_logs` dari `UPDATE`, `DELETE`, dan `TRUNCATE`).
2. **Ketergantungan Autentikasi pada Tabel `profiles` & Edge Function**:
   - `AuthContext.jsx` dan `UserManagement.jsx` membaca tabel `profiles` serta memanggil Edge Function `admin-create-user`, yang definisinya belum tercakup dalam `supabase/migrations/0001_init.sql`.
3. **Manajemen Env**:
   - `.env` dan `.env.local` sudah masuk `.gitignore`, namun `.env.local` wajib dibuat dari `.env.example` agar `supabaseClient.js` tidak melempar error saat startup.

---

## 6. Kesesuaian Terhadap Rubrik Proyek Akhir Struktur Data

| Kriteria Rubrik | Status | Catatan |
|---|---|---|
| Implementasi manual Stack, Queue, Linked List, Rekursif, Tree, Graph | **Terpenuhi** | Seluruh modul berada di `src/structures/` dengan implementasi manual (linked-node Queue, Doubly Linked List, N-ary Tree, Adjacency-List Graph + Dijkstra, fungsi rekursif). |
| Integrasi nyata ke fitur aplikasi (bukan dummy) | **Terpenuhi** | Stack (Undo di `RiskAnalysis`), Queue & Linked List (Laporan Warga di `Dashboard`), Tree & Rekursif (Hierarki Wilayah di `LiveMonitoring`), Graph (Rute Evakuasi di `mapEngine`). |
| Dokumentasi kompleksitas Big-O | **Terpenuhi** | Didokumentasikan di JSDoc tiap modul, `docs/BIG_O_ANALYSIS.md`, dan `DataStructureLab.jsx`. |
| Halaman Data Structure Laboratory | **Terpenuhi** | Tersedia di `/structures` (`DataStructureLab.jsx`) dengan eksekusi langsung ke instance nyata. |
| Unit test & uji efisiensi | **Terpenuhi secara kode, menunggu eksekusi lokal** | `tests/dataStructures.test.mjs`, `tests/engine.test.mjs`, `tests/benchmark.mjs` sudah tersedia; eksekusi terhambat oleh environment host. |
| Dokumentasi, artikel ilmiah, naskah demo, & presentasi | **Terpenuhi** | Lengkap di `README.md` dan folder `docs/` tanpa fabrikasi identitas atau hasil uji. |

---

## 7. Rekomendasi Perbaikan Terakhir

1. **Jalankan & Catat Hasil Uji Lokal**: Jalankan `npm test`, `npm run bench`, dan `npm run build` di folder `flowsafe/` melalui terminal lokal Anda, lalu salin output aktualnya ke `docs/TEST_CASES.md`, `docs/SCIENTIFIC_ARTICLE_DRAFT.md`, dan `docs/PRESENTATION_OUTLINE.md`.
2. **Perbaiki Guard `supabaseClient.js` & Filter `BlackBox.jsx`**:
   - Kembalikan `null` di `supabaseClient.js` saat env kosong (atau pastikan `.env.local` terisi) agar mode demo tidak crash.
   - Ganti daftar `['FS-ST-A01', 'FS-ST-B01', 'FS-ST-C01']` di `BlackBox.jsx` menjadi `S01`–`S08`.
3. **Bersihkan Dependensi**: Hapus `leaflet` dan `react-leaflet` dari `package.json` setelah `npm run build` terverifikasi lulus.
4. **Lengkapi Identitas Tim**: Isi placeholder `[Nama Anggota]`, `[NIM]`, dan `[Nama Dosen Pengampu]` pada `docs/SCIENTIFIC_ARTICLE_DRAFT.md` dan `docs/PRESENTATION_OUTLINE.md` sebelum pengumpulan akhir.
