# FINAL ACADEMIC & TECHNICAL AUDIT — FLOWSAFE

Tanggal audit: 2026-12-09  
Basis verifikasi: Inspeksi langsung seluruh file sumber, konfigurasi, skema SQL, dan dokumentasi di `flowsafe/`, dikombinasikan dengan hasil pengujian yang dilaporkan dari eksekusi lokal:
- Engine test (`npm run test:engine`): **21 lulus, 0 gagal**
- Map validation (`npm run test:map`): **seluruh pemeriksaan lulus**
- Data structure unit test (`npm run test:structures`): **8 lulus, 0 gagal**
- Benchmark (`npm run bench`): **Stack, Queue, Linked List, Tree, dan Graph berhasil dijalankan**
- Build produksi (`npm run build`): **berhasil dengan peringatan bundle JavaScript sekitar `1.008,86 kB`**

---

## 1. Klasifikasi Status Proyek

### A. TERBUKTI SELESAI
1. **Implementasi Manual Struktur Data & Traversal (`src/structures/`)**:
   - `Queue.js` (`Queue`, `QueueNode`), `LinkedList.js` (`LinkedList`, `ListNode`), `Tree.js` (`Tree`, `TreeNode`), `Graph.js` (`Graph`), `recursiveTraversal.js`, `Stack.js` (`Stack`), dan `index.js`.
   - Seluruh unit test struktur data (`tests/dataStructures.test.mjs`: **8 lulus, 0 gagal**) dan benchmark (`tests/benchmark.mjs`) telah lulus/berhasil dijalankan.
2. **Integrasi Nyata ke Fitur Operasional FLOWSAFE**:
   - **Stack** → `configUndoStack` & `undoConfig()` di `src/services/simulationEngine.js`, terhubung ke tombol *Undo konfigurasi* di `src/pages/RiskAnalysis.jsx`.
   - **Queue** → `reportQueue`, `submitCitizenReport()`, `processNextCitizenReport()` di `src/services/simulationEngine.js`, terhubung ke panel *Antrean laporan warga* di `src/pages/Dashboard.jsx`.
   - **Linked List** → `activeReports` & `resolveCitizenReport()` di `src/services/simulationEngine.js`, terhubung ke panel *Daftar laporan aktif* di `src/pages/Dashboard.jsx`.
   - **Tree & Rekursif** → `buildRegionHierarchyTree()` & `searchRegionHierarchy()` di `src/services/mapEngine.js`, terhubung ke panel *Penelusuran Hierarki Wilayah* di `src/pages/LiveMonitoring.jsx`.
   - **Graph** → `buildRoadGraph()` & `findPath()` (memakai `graph.dijkstra()`) di `src/services/mapEngine.js`, terhubung ke perhitungan rute evakuasi di `src/pages/LiveMonitoring.jsx`.
   - Terverifikasi oleh `tests/engine.test.mjs` (**21 lulus, 0 gagal**) dan `tests/map.test.mjs` (**seluruh pemeriksaan lulus**).
3. **Halaman Data Structure Laboratory (`src/pages/DataStructureLab.jsx`)**:
   - Terdaftar di `src/App.jsx` pada rute `/structures` (*Data structure lab*).
   - Memanggil instance asli `Stack`, `Queue`, `LinkedList`, `Tree`, `Graph`, dan fungsi `recursiveTraversal` secara langsung melalui `useRef`.
4. **Build Produksi (`npm run build`)**:
   - Berhasil dikompilasi oleh Vite (dengan catatan peringatan ukuran chunk `~1.008,86 kB`).
5. **Dokumentasi Akademik & Skema Dasar**:
   - `README.md`, `docs/PROJECT_AUDIT.md`, `docs/ARCHITECTURE.md`, `docs/BIG_O_ANALYSIS.md`, `docs/TEST_CASES.md`, `docs/DEMO_SCRIPT.md`, `docs/SCIENTIFIC_ARTICLE_DRAFT.md`, `docs/PRESENTATION_OUTLINE.md`, `docs/FINAL_AUDIT.md`, `supabase/migrations/0001_init.sql`, `scripts/generate-seed.mjs`, `supabase/seed.sql`, dan `.env.example`.

### B. SELESAI TAPI PERLU VERIFIKASI
1. **Autentikasi, Role (`admin` / `petugas` / `warga`), & Manajemen Pengguna di Klien**:
   - Implementasi UI & konteks sudah ada di `src/contexts/AuthContext.jsx`, `src/pages/Login.jsx`, `src/pages/UserManagement.jsx`, dan `src/App.jsx` (`Workspace` untuk `admin`/`petugas`, `CitizenPage` untuk `warga`, proteksi rute `/users` khusus `admin`).
   - **Perlu verifikasi runtime terhadap instance Supabase aktif** (login, pengambilan profil, dan pemanggilan Edge Function `admin-create-user`), karena tidak ada unit test autentikasi maupun eksekusi live Supabase di repo ini.
2. **Eksekusi SQL Migration & Seed di Supabase**:
   - `supabase/migrations/0001_init.sql` (termasuk trigger append-only `blackbox_block_mutation`) dan `supabase/seed.sql` sudah tersedia, namun **belum diverifikasi langsung** terhadap instance PostgreSQL/Supabase live.
3. **Keluaran Angka Aktual Benchmark**:
   - Benchmark `tests/benchmark.mjs` dilaporkan berhasil dijalankan, tetapi nilai milidetik spesifik belum disalin ke `docs/TEST_CASES.md` / `docs/SCIENTIFIC_ARTICLE_DRAFT.md`.

### C. BELUM SELESAI
1. **Definisi Tabel `profiles` & Edge Function `admin-create-user` di Repositori**:
   - `AuthContext.jsx` dan `UserManagement.jsx` bergantung pada tabel `profiles` (`id, full_name, role, phone`) dan Edge Function `admin-create-user`, namun kedua artefak backend tersebut **belum ada** di folder `supabase/`.
2. **Adapter Async Supabase & Outbox di `databaseService.js`**:
   - `src/services/databaseService.js` masih sinkron (`localStorage` only); penulisan `readings`, `alerts`, dan `blackbox_logs` ke PostgreSQL serta antrean `flowsafe:outbox` belum diimplementasikan.
3. **Pengetatan Kebijakan RLS di `0001_init.sql`**:
   - Kebijakan RLS saat ini masih menggunakan `using (true)` / `with check (true)` untuk operasi `SELECT`/`INSERT`/`UPDATE` dengan kunci anon.
4. **Penanganan Env Kosong di `supabaseClient.js`**:
   - `src/services/supabaseClient.js:7-11` masih melempar `Error` jika `.env.local` tidak diisi, sehingga menghalangi mode demo tanpa Supabase.
5. **Pembersihan Minor**:
   - Dropdown filter stasiun di `src/pages/BlackBox.jsx:24` masih `['FS-ST-A01', 'FS-ST-B01', 'FS-ST-C01']`.
   - `leaflet` & `react-leaflet` masih ada di `package.json`, dan ukuran bundle JS (`1.008,86 kB`) belum dipecah (*code-splitting*).

---

## 2. Evaluasi Detail Struktur Data (Manual vs Wrapper, Big-O, Bukti, & Kekurangan)

| Struktur Data | File & Fungsi Utama | Manual vs Wrapper JS | Kompleksitas Big-O | Bukti Integrasi Fitur Nyata | Kekurangan / Catatan Akademik |
|---|---|---|---|---|---|
| **Stack (LIFO)** | `src/structures/Stack.js`<br>`push`, `pop`, `peek`, `isEmpty`, `size`, `clear`, `toArray` | **ADT Wrapper di atas `Array` JS (`#items = []`)**. Tidak memakai pointer node, tetapi mengenkapsulasi disiplin LIFO murni. | `push`: $O(1)$ amortized<br>`pop`: $O(1)$<br>`peek`: $O(1)$<br>`toArray`: $O(n)$ | `simulationEngine.js` (`configUndoStack`, `undoConfig()`) + `RiskAnalysis.jsx` (tombol *Undo konfigurasi*). | Menggunakan array dinamis JS sehingga bukan *linked-stack*; tidak ada batas maksimum kapasitas (`maxSize`) jika undo menumpuk sangat banyak. |
| **Queue (FIFO)** | `src/structures/Queue.js`<br>`QueueNode`, `enqueue`, `dequeue`, `peek`, `isEmpty`, `size`, `clear`, `toArray` | **Manual murni (Linked Nodes `#head` & `#tail`)**. Tidak memakai `Array.shift()`. | `enqueue`: $O(1)$<br>`dequeue`: $O(1)$<br>`peek`: $O(1)$<br>`toArray`: $O(n)$ | `simulationEngine.js` (`reportQueue`, `submitCitizenReport()`, `processNextCitizenReport()`) + `Dashboard.jsx` (*Antrean laporan warga*). | Hanya mendukung akses ujung depan (`peek`/`dequeue`), tidak mendukung prioritas (bukan Priority Queue). |
| **Linked List** | `src/structures/LinkedList.js`<br>`ListNode` (`prev`, `next`), `append`, `prepend`, `insertAt`, `removeFirst`, `removeLast`, `removeBy`, `find`, `getAt`, `toArray`, `toArrayReverse` | **Manual murni (Doubly Linked List)** dengan pointer `#head`, `#tail`, `#count`, serta traversal dua arah di `#nodeAt`. | `append`/`prepend`: $O(1)$<br>`removeFirst`/`Last`: $O(1)$<br>`insertAt`/`getAt`: $O(n)$<br>`removeBy`/`find`: $O(n)$ | `simulationEngine.js` (`activeReports`, `resolveCitizenReport()`) + `Dashboard.jsx` (*Daftar laporan aktif*). | Pencarian & penghapusan berdasarkan ID (`removeBy`) tetap $O(n)$ karena tidak dipasangkan dengan Hash Map indeks. |
| **Tree** | `src/structures/Tree.js`<br>`TreeNode` (`id`, `value`, `parent`, `children`), `setRoot`, `addChild`, `find`, `remove`, `traversePreOrder`, `traversePostOrder`, `traverseBFS`, `getHeight`, `getPathTo`, `size` | **Manual murni (N-ary Tree)** dengan relasi `parent` & `children`, `traverseBFS` memakai `Queue` manual. | `setRoot`: $O(1)$<br>`find`/`addChild`/`remove`: $O(n)$<br>`traversePre/Post`: $O(n)$ time, $O(h)$ space<br>`traverseBFS`: $O(n)$ time, $O(w)$ space | `mapEngine.js` (`buildRegionHierarchyTree()`) + `LiveMonitoring.jsx` (*Penelusuran Hierarki Wilayah*). | `find(id)` melakukan DFS rekursif $O(n)$ setiap kali `addChild` atau `remove` dipanggil (belum memakai indeks `Map` pendamping). |
| **Recursive Traversal** | `src/structures/recursiveTraversal.js`<br>`traverseTreePreOrder`, `traverseTreePostOrder`, `findInTreeRecursive`, `collectTreeLeaves`, `dfsGraphRecursive`, `findAllPathsRecursive`, `traverseLinkedListRecursive` | **Implementasi rekursif murni** dengan *base case* dan *recursive step* eksplisit. | Tree traversals: $O(n)$ time, $O(h)$ space<br>`dfsGraphRecursive`: $O(V + E)$<br>`findAllPathsRecursive`: $O(V!)$ worst-case | `mapEngine.js` (`searchRegionHierarchy()`), `Tree.js`, dan `DataStructureLab.jsx`. | `traverseLinkedListRecursive` memakai $O(n)$ call stack (berisiko *stack overflow* jika $n$ sangat besar); `findAllPathsRecursive` eksponensial pada graf padat tanpa `maxDepth`. |
| **Graph** | `src/structures/Graph.js`<br>`addVertex`, `addEdge`, `removeEdge`, `removeVertex`, `bfs`, `dfs`, `dijkstra`, `isConnected` | **Hibrida**: memakai `Map` ES6 (`#vertices`, `#adjacency`) untuk *adjacency list*, dengan **algoritma graf manual** (`bfs` via `Queue`, `dfs` via `Stack`, `dijkstra` manual). | `addVertex`/`addEdge`: $O(1)$<br>`bfs`/`dfs`/`isConnected`: $O(V + E)$<br>`dijkstra`: $O(V^2 + E)$ | `mapEngine.js` (`buildRoadGraph()`, `findPath()`) + `LiveMonitoring.jsx` (rute evakuasi SVG). | `dijkstra` memakai *linear scan* ($O(V^2 + E)$) alih-alih Min-Heap ($O((V + E)\log V)$), cukup untuk 13 simpul peta saat ini tetapi kurang optimal untuk graf ribuan simpul. |

---

## 3. Verifikasi Data Structure Laboratory (`src/pages/DataStructureLab.jsx`)

- **Terverifikasi nyata**: `DataStructureLab.jsx` mengimpor langsung `Stack`, `Queue`, `LinkedList`, `Tree`, `Graph`, dan seluruh fungsi dari `src/structures/index.js`.
- Setiap tab menyimpan instance asli di `useRef` (`stackRef`, `queueRef`, `listRef`, `treeRef`, `graphRef`) dan setiap tombol memanggil method instance sebenarnya (`push`, `pop`, `enqueue`, `dequeue`, `append`, `prepend`, `insertAt`, `removeFirst`, `removeLast`, `addChild`, `findInTreeRecursive`, `traverseTreePreOrder`, `traverseTreePostOrder`, `traverseBFS`, `collectTreeLeaves`, `dijkstra`, `bfs`, `dfsGraphRecursive`, `findAllPathsRecursive`, `traverseLinkedListRecursive`) sebelum menyinkronkan tampilan React.

---

## 4. Evaluasi Supabase Auth, PostgreSQL, RLS, & Role

1. **Kelebihan yang sudah ada**:
   - Trigger `blackbox_block_mutation` di `supabase/migrations/0001_init.sql` efektif menolak `UPDATE`, `DELETE`, dan `TRUNCATE` pada `blackbox_logs` di level database.
   - `AuthContext.jsx` memverifikasi sesi Supabase dan memuat role dari tabel `profiles`; `App.jsx` memisahkan akses `warga` (`CitizenPage`) dan `admin`/`petugas` (`Workspace`), serta membatasi `/users` hanya untuk `role === 'admin'`.
2. **Kelemahan / Celah yang perlu dicatat**:
   - `0001_init.sql` belum mendefinisikan tabel `profiles` dan belum ada kode Edge Function `admin-create-user` di repositori.
   - Kebijakan RLS di `0001_init.sql` masih terbuka (`using (true)` / `with check (true)`), sehingga kunci anon dapat melakukan `INSERT` bebas pada tabel operasional.
   - `supabaseClient.js` melempar error fatal jika `.env.local` belum diisi.

---

## 5. Rekomendasi Perbaikan Sebelum Pengumpulan / Produksi

1. **Lengkapi nilai numerik benchmark & hasil build** pada `docs/TEST_CASES.md`, `docs/SCIENTIFIC_ARTICLE_DRAFT.md`, dan `docs/PRESENTATION_OUTLINE.md` sesuai output aktual terminal Anda.
2. **Tambahkan fallback aman** di `src/services/supabaseClient.js` bila env kosong agar mode demo `localStorage` tetap berjalan tanpa `.env.local`.
3. **Perbaiki filter stasiun usang** di `src/pages/BlackBox.jsx:24` (`FS-ST-A01..C01` → `S01`–`S08`).
4. **Sertakan skema tabel `profiles` & RLS berbasis `auth.uid()` / `role`** pada migrasi Supabase jika fitur login/role akan dideploy ke produksi, serta hapus `leaflet`/`react-leaflet` dari `package.json` dan lakukan *code-splitting* (`React.lazy`) untuk menurunkan ukuran bundle `1.008,86 kB`.
