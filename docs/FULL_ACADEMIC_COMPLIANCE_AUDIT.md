# FULL ACADEMIC COMPLIANCE AUDIT — FLOWSAFE v2

Tanggal audit: 2026-12-09  
Direktori target: `C:\Users\ASUS\Downloads\flowsafe-fixed\flowsafe`  
Mode audit: Read-only (tidak mengubah kode, tidak menjalankan SQL, tidak menghapus file).

---

## 1. Executive Summary
**FLOWSAFE v2** (*Integrated Flood Early Warning & Response System*) telah memenuhi sebagian besar persyaratan inti **Struktur Data** (implementasi manual `Stack`, `Queue`, `LinkedList`, `Tree`, `Graph`, `Recursive Traversal`, integrasi nyata ke fitur aplikasi, halaman `DataStructureLab.jsx`, serta unit test & benchmark). Namun, pada aspek **Database Multi-User & RLS** (sinkronisasi `localStorage` vs Supabase, tabel `profiles`, Edge Function `admin-create-user`, dan pengetatan RLS), **Dokumentasi Akademik** (kelengkapan `README.md` dengan SDG 11/13 & kontribusi tim), serta **Artikel Ilmiah & Slide Presentasi** (abstrak Inggris, tinjauan pustaka, rekomendasi jurnal SINTA, identitas penulis/NIM/dosen yang masih `DATA BELUM TERSEDIA`), masih terdapat kesenjangan yang perlu dilengkapi sebelum pengumpulan akhir.

---

## 2. Identitas Project
- **Nama Project**: FLOWSAFE — Integrated Flood Early Warning & Response System (*"Detect Early. Inform Faster. Save Lives."*)
- **Konteks Akademik**: S1 Pendidikan Teknologi Informasi, Universitas Negeri Surabaya (UNESA) — Mata Kuliah Struktur Data (SDG 11 & SDG 13)
- **Role Pengguna**: Admin, Petugas, Warga
- **Tech Stack Aktual**: React 18, Vite 6, JavaScript (ESM), Tailwind CSS 4, React Router 6, Recharts, Lucide React, `date-fns`, Supabase Auth & PostgreSQL (`@supabase/supabase-js`), `localStorage` (mode demo/cache).
- **Catatan Simulasi**: Seluruh sensor (`S01`–`S08`), sirene, dan peta SVG (`1000×640`) bersifat simulasi akademik.

---

## 3. Hasil Audit Enam Struktur Data (Bobot 30%)

| Struktur Data | Lokasi File | Operasi Tersedia | Lokasi Penggunaan Nyata | Unit Test | Big-O | Status Kesesuaian | Kekurangan | Rekomendasi Perbaikan |
|---|---|---|---|---|---|---|---|---|
| **Stack (LIFO)** | `src/structures/Stack.js` (`Stack`) | `push`, `pop`, `peek`, `isEmpty`, `size`, `clear`, `toArray` | `src/services/simulationEngine.js` (`configUndoStack`, `undoConfig()`), `src/pages/RiskAnalysis.jsx` (tombol *Undo konfigurasi*), `Graph.dfs` | `tests/dataStructures.test.mjs`, `tests/engine.test.mjs` (#19) | `push`/`pop`/`peek`: $O(1)$ | **TERPENUHI** | Menggunakan `#items = []` (wrapper Array JS), belum ada `maxSize`. | Pertahankan; opsional batasi kapasitas undo. |
| **Queue (FIFO)** | `src/structures/Queue.js` (`Queue`, `QueueNode`) | `enqueue`, `dequeue`, `peek`, `isEmpty`, `size`, `clear`, `toArray` | `src/services/simulationEngine.js` (`reportQueue`, `submitCitizenReport()`, `processNextCitizenReport()`), `src/pages/Dashboard.jsx`, `Tree.traverseBFS`, `Graph.bfs` | `tests/dataStructures.test.mjs`, `tests/engine.test.mjs` (#20) | `enqueue`/`dequeue`/`peek`: $O(1)$ (linked-node) | **TERPENUHI** | Tidak mendukung prioritas (FIFO murni). | Sudah optimal untuk antrean FIFO laporan warga. |
| **Linked List** | `src/structures/LinkedList.js` (`LinkedList`, `ListNode`) | `append`, `prepend`, `insertAt`, `removeFirst`, `removeLast`, `removeBy`, `find`, `getAt`, `toArray`, `toArrayReverse` | `src/services/simulationEngine.js` (`activeReports`, `resolveCitizenReport()`), `src/pages/Dashboard.jsx` (*Daftar laporan aktif*) | `tests/dataStructures.test.mjs`, `tests/engine.test.mjs` (#20) | `append`/`prepend`/`removeFirst`/`Last`: $O(1)$; `find`/`removeBy`: $O(n)$ | **TERPENUHI** | `removeBy` mencari linear $O(n)$. | Sudah sesuai kebutuhan daftar laporan aktif dinamis. |
| **Rekursi** | `src/structures/recursiveTraversal.js` | `traverseTreePreOrder`, `traverseTreePostOrder`, `findInTreeRecursive`, `collectTreeLeaves`, `dfsGraphRecursive`, `findAllPathsRecursive`, `traverseLinkedListRecursive` | `src/services/mapEngine.js` (`searchRegionHierarchy()`), `Tree.js`, `src/pages/LiveMonitoring.jsx`, `DataStructureLab.jsx` | `tests/dataStructures.test.mjs`, `tests/engine.test.mjs` (#21) | Tree: $O(n)$ time, $O(h)$ space; `findAllPaths`: $O(V!)$ worst | **TERPENUHI** | `traverseLinkedListRecursive` memakai $O(n)$ call stack. | Gunakan hanya pada ukuran daftar terbatas atau pakai iteratif untuk $n$ besar. |
| **Tree** | `src/structures/Tree.js` (`Tree`, `TreeNode`) | `setRoot`, `addChild`, `find`, `remove`, `traversePreOrder`, `traversePostOrder`, `traverseBFS`, `getHeight`, `getPathTo`, `size` | `src/services/mapEngine.js` (`buildRegionHierarchyTree()`), `src/pages/LiveMonitoring.jsx` (*Penelusuran Hierarki Wilayah*) | `tests/dataStructures.test.mjs`, `tests/engine.test.mjs` (#21) | `find`/`addChild`/`remove`: $O(n)$ | **TERPENUHI** | `find(id)` melakukan DFS $O(n)$ tanpa indeks `Map`. | Sudah sesuai untuk hierarki wilayah skala prototipe. |
| **Graph** | `src/structures/Graph.js` (`Graph`) | `addVertex`, `addEdge`, `removeEdge`, `removeVertex`, `bfs`, `dfs`, `dijkstra`, `isConnected` | `src/services/mapEngine.js` (`buildRoadGraph()`, `findPath()` memakai `graph.dijkstra()`), `src/pages/LiveMonitoring.jsx` | `tests/dataStructures.test.mjs`, `tests/engine.test.mjs` (#21) | `bfs`/`dfs`: $O(V+E)$; `dijkstra`: $O(V^2+E)$ | **TERPENUHI** | `dijkstra` memakai linear scan $O(V^2+E)$, bukan Min-Heap. | Cukup untuk 13 simpul; dapat di-upgrade ke Min-Heap bila graf membesar. |

**Kesimpulan Struktur Data:** Tidak ada struktur data yang sekadar pajangan; keenamnya memiliki implementasi manual/nyata dan digunakan langsung oleh fitur operasional aplikasi.

---

## 4. Hasil Audit Database Multi-User (Bobot 30% gabungan dengan Struktur Data)

### 4.1 Pemeriksaan Komponen Klien & Backend
- `src/services/supabaseClient.js`: Membuat client Supabase, **tetapi melempar `Error` saat import** jika `VITE_SUPABASE_URL` atau `VITE_SUPABASE_ANON_KEY` kosong (menghalangi fallback `localStorage`).
- `src/contexts/AuthContext.jsx`, `src/pages/Login.jsx`, `src/pages/UserManagement.jsx`: Mengimplementasikan login Supabase Auth, pemuatan profil dari tabel `profiles`, proteksi role `admin`/`petugas`/`warga` di `src/App.jsx`, serta pemanggilan Edge Function `admin-create-user`.
- `src/services/databaseService.js`: Masih **sinkron penuh dengan `localStorage`**; belum ada `supabaseAdapter` async maupun sinkronisasi otomatis ke PostgreSQL.
- Edge Function `admin-create-user`: **Tidak ditemukan** di direktori lokal `supabase/functions/`.

### 4.2 Perbandingan 17 Tabel Target vs Migrasi Lokal (`supabase/migrations/0001_init.sql`)
Migrasi lokal `0001_init.sql` saat ini memiliki **12 tabel** (`stations`, `settlements`, `sirens`, `posts`, `road_nodes`, `road_edges`, `flood_zones`, `readings`, `alerts`, `blackbox_logs`, `app_settings`, `citizen_reports`) dengan trigger append-only `blackbox_block_mutation` dan indeks `readings`.

Perbandingan terhadap 17 tabel target:
- **Ada dengan nama sama**: `stations`, `settlements` (tambahan), `sirens`, `road_nodes`, `road_edges`, `flood_zones`, `alerts`.
- **Ada dengan nama berbeda**: `blackbox_logs` (target: `black_box_logs`), `readings` (target: `station_readings`), `posts` (target: `evacuation_points`), `citizen_reports` (target: `reports`).
- **Belum ada di `0001_init.sql`**: `profiles`, `regions`, `evacuation_routes`, `evacuation_route_segments`, `activity_logs`, `incident_notes`, `simulation_runs`.
- **Keamanan RLS**: Kebijakan di `0001_init.sql` masih permisif (`using (true)` / `with check (true)` untuk anon/authenticated). Service role key tidak bocor di kode klien (aman).
- **Status Database Multi-User**: **TERPENUHI SEBAGIAN** (trigger append-only & UI Auth/Role ada, tetapi skema `profiles`, Edge Function `admin-create-user`, sinkronisasi `databaseService.js`, dan RLS ketat belum lengkap; belum terverifikasi terhadap instance Supabase live).

---

## 5. Hasil Audit Fitur Web (Bobot 20%)
- **Autentikasi & Role**: Login, logout, session persistence, proteksi rute `/users` (`admin`), `Workspace` (`admin`/`petugas`), dan `CitizenPage` (`warga`) tersedia di `App.jsx` & `AuthContext.jsx` (**TERPENUHI SEBAGIAN** — perlu verifikasi live Supabase).
- **Fitur Utama FLOWSAFE**: Monitoring 8 sensor (`S01`–`S08`), tinggi air, curah hujan, laju kenaikan, status risiko (`NORMAL`/`WASPADA`/`SIAGA`/`BAHAYA`), simulasi sirene, peta SVG fiktif (`FictionalMap.jsx`), zona banjir, permukiman, posko, rute evakuasi (`Graph.dijkstra`), laporan warga (`Queue` → `LinkedList`), Black Box, Investigation, dan Device Simulation seluruhnya **TERPENUHI** dan interaktif.
- **Data Structure Laboratory (`/structures`)**: `src/pages/DataStructureLab.jsx` menampilkan semua struktur data secara interaktif dengan eksekusi instance asli dan tabel Big-O (**TERPENUHI**).

---

## 6. Hasil Audit Dokumentasi (Bobot 10%)
- **Modularitas Source Code**: Folder `components/`, `contexts/`, `data/`, `pages/`, `services/`, `structures/`, `utils/`, `supabase/`, `scripts/`, `tests/` tertata rapi (**TERPENUHI**).
- **`README.md`**: Memuat deskripsi, teknologi, cara menjalankan, alur data, struktur folder, fitur, pengujian, dan setup Supabase, **namun belum memuat** rumusan masalah, hubungan eksplisit dengan SDG 11 & SDG 13, penjelasan rinci 6 struktur data & Big-O di dalam README, screenshot, kontribusi anggota kelompok, dan daftar referensi (**TERPENUHI SEBAGIAN**).

---

## 7. Hasil Audit Pengujian
Eksekusi langsung dari lingkungan audit ini terhambat error host (`exec: "c:\\Users\\ASUS\\Downloads\\flowsafe-fixed\\powershell": executable file not found in %PATH%`). Berdasarkan hasil eksekusi lokal yang dilaporkan:
- `npm run test:engine`: **21 lulus, 0 gagal**
- `npm run test:map`: **Seluruh pemeriksaan lulus**
- `npm run test:structures`: **8 lulus, 0 gagal**
- `npm run bench`: **Berhasil dijalankan** (Stack, Queue, Linked List, Tree, Graph)
- `npm run build`: **Berhasil** dengan peringatan ukuran bundle JS `~1.008,86 kB`
- **Belum Diuji Secara Otomatis**: Uji autentikasi Supabase live, uji RLS PostgreSQL live, dan uji Edge Function `admin-create-user` (**BELUM DIUJI**).

---

## 8. Hasil Audit Artikel Ilmiah (Bobot 30% gabungan)
`docs/SCIENTIFIC_ARTICLE_DRAFT.md` sudah tersedia, **namun** masih berstatus **TERPENUHI SEBAGIAN**:
- **Sudah ada**: Judul, Abstrak Bahasa Indonesia, Pendahuluan, Metodologi & Perancangan Struktur Data, Implementasi, Kesimpulan.
- **Belum tersedia / `DATA BELUM TERSEDIA`**: Identitas penulis, NIM, Dosen Pengampu, Fakultas resmi UNESA, Abstract Bahasa Inggris, Kata Kunci, Tinjauan Pustaka, Hasil Pengujian aktual (angka benchmark), Pembahasan mendalam, Daftar Pustaka, dan Rekomendasi Jurnal SINTA beserta link/biaya/template. Belum ada bukti submit jurnal.

---

## 9. Hasil Audit Video Demo & Presentasi
- **Video Demo (`docs/DEMO_SCRIPT.md`)**: Naskah 5–8 menit tersedia dan mencakup alur utama, **namun belum mencakup** skenario login per role (`admin`/`petugas`/`warga`) dan penekanan SDG 11/13 (**TERPENUHI SEBAGIAN**).
- **Slide Presentasi (`docs/PRESENTATION_OUTLINE.md`)**: Tersedia 12 slide (**TERPENUHI SEBAGIAN** — perlu diperluas menjadi 18 slide sesuai daftar minimal pada Bagian 9, termasuk slide terpisah untuk SDGs, Database, dan masing-masing 6 struktur data).

---

## 10. Tabel Kesesuaian & Perhitungan Skor Berdasarkan Bobot

| Komponen | Bobot | Status | Estimasi Kesesuaian | Skor Tertimbang |
|---|---:|---|---:|---:|
| Struktur Data (6 modul + integrasi + test) + Database Multi-User | 30% | TERPENUHI (Struktur Data) / TERPENUHI SEBAGIAN (Database) | ~75% | 22.5% |
| Solusi + SDGs (SDG 11 & SDG 13) | 10% | TERPENUHI SEBAGIAN | ~70% | 7.0% |
| Fungsi + UI (termasuk `/structures`) | 20% | TERPENUHI | ~90% | 18.0% |
| Dokumentasi (`README.md`, `docs/`, SQL, seed) | 10% | TERPENUHI SEBAGIAN | ~75% | 7.5% |
| Artikel Ilmiah + Submit + Presentasi + Video Demo | 30% | TERPENUHI SEBAGIAN | ~45% | 13.5% |
| **Total Skor Sementara** | **100%** | — | — | **68.5%** |

---

## 11. Daftar Temuan (Kritis, Sedang, Ringan)

### Temuan Kritis
1. **Tabel `profiles` & Edge Function `admin-create-user` tidak ada di `supabase/`**, padahal `AuthContext.jsx` dan `UserManagement.jsx` bergantung penuh pada keduanya.
2. **Kebijakan RLS di `0001_init.sql` masih terbuka (`using (true)` / `with check (true)`)** dan `databaseService.js` belum tersinkron ke Supabase.
3. **`supabaseClient.js` melempar `Error` saat startup** jika `.env.local` kosong, sehingga aplikasi crash dalam mode demo tanpa Supabase.

### Temuan Sedang
1. `docs/SCIENTIFIC_ARTICLE_DRAFT.md` belum memiliki identitas penulis/NIM/dosen (`DATA BELUM TERSEDIA`), Abstract EN, Tinjauan Pustaka, Daftar Pustaka, dan rekomendasi jurnal SINTA.
2. `README.md` belum mencantumkan SDG 11/13, rumusan masalah, kontribusi anggota, dan referensi.
3. `BlackBox.jsx:24` masih memakai filter stasiun lama `['FS-ST-A01', 'FS-ST-B01', 'FS-ST-C01']`.

### Temuan Ringan
1. `package.json` masih mencantumkan `leaflet` dan `react-leaflet` yang tidak lagi digunakan.
2. Bundle JS hasil `npm run build` sekitar `1.008,86 kB` (perlu *code-splitting* `React.lazy`).
3. `docs/PRESENTATION_OUTLINE.md` baru 12 slide (target minimal 18 slide) dan `docs/DEMO_SCRIPT.md` belum memasukkan demo login per role.

---

## 12. Rekomendasi Perbaikan Berdasarkan Prioritas
1. **Prioritas 1 (Kritis)**: Tambahkan migrasi SQL untuk tabel `profiles` + RLS berbasis `auth.uid()` dan role, serta guard aman di `supabaseClient.js` agar tidak crash tanpa `.env.local`.
2. **Prioritas 2 (Akademik)**: Lengkapi `docs/SCIENTIFIC_ARTICLE_DRAFT.md` (identitas tim, Abstract EN, Tinjauan Pustaka, hasil benchmark aktual, Daftar Pustaka, rekomendasi jurnal SINTA) dan lengkapi `README.md` (SDG 11/13, rumusan masalah, kontribusi anggota).
3. **Prioritas 3 (Teknis & Presentasi)**: Perbaiki filter `BlackBox.jsx`, hapus `leaflet`/`react-leaflet` dari `package.json`, dan perluas `docs/PRESENTATION_OUTLINE.md` ke 18 slide serta `docs/DEMO_SCRIPT.md` dengan demo login per role.

---

## 13. Kesimpulan Kesiapan Project
Secara **implementasi Struktur Data dan fitur aplikasi web**, FLOWSAFE v2 **sudah siap didemokan** dan memenuhi rubrik inti Struktur Data. Namun untuk **pengumpulan akhir mata kuliah dan publikasi artikel**, project berstatus **Siap dengan Catatan Perbaikan** pada kelengkapan skema `profiles`/RLS Supabase, penyempurnaan `README.md`, serta pelengkapan dokumen artikel ilmiah dan slide presentasi.
