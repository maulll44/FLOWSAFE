# FLOWSAFE — Integrated Flood Early Warning & Response System
*"Detect Early. Inform Faster. Save Lives."*

Prototipe akademik **S1 Pendidikan Teknologi Informasi, Universitas Negeri Surabaya (UNESA)** — Mata Kuliah **Struktur Data**.

> **Disclaimer:** Seluruh sensor (`S01`–`S08`), sirene, dan peta SVG fiktif bersifat **SIMULASI**. Tidak ada perangkat IoT fisik yang terhubung dan belum tervalidasi untuk peringatan bencana nyata.

---

## 1. Latar Belakang & Rumusan Masalah
Keterlambatan deteksi kenaikan muka air dari hulu ke hilir, tidak terkelolanya antrean laporan warga, serta tertutupnya akses jalan/jembatan saat banjir sering menghambat respons evakuasi.
**Rumusan Masalah:**
1. Bagaimana memodelkan pemantauan banjir berantai (8 stasiun `S01`–`S08`) dan penentuan rute evakuasi alternatif secara real-time?
2. Bagaimana menerapkan struktur data manual (`Stack`, `Queue`, `Linked List`, `Tree`, `Graph`, `Recursive Traversal`) secara nyata pada fitur sistem peringatan dini banjir?

## 2. Tujuan, Solusi, & Hubungan dengan SDGs
- **Tujuan & Solusi**: Membangun aplikasi web **FLOWSAFE** yang memadukan simulasi hidrologi hulu→hilir, peta fiksi SVG interaktif, *Black Box append-only*, serta *Data Structure Laboratory* (`/structures`).
- **Keterkaitan SDGs**:
  - **SDG 11 (Sustainable Cities and Communities)**: Meningkatkan ketangguhan permukiman melalui peringatan dini dan jalur evakuasi aman.
  - **SDG 13 (Climate Action)**: Memperkuat kapasitas adaptasi dan respons cepat terhadap bahaya hidrometeorologi (banjir).

## 3. Teknologi
- **Frontend**: React 18, Vite 6, JavaScript (ESM), Tailwind CSS 4, React Router 6, Recharts, Lucide React, `date-fns`
- **Peta**: Peta SVG fiktif kustom (`viewBox 1000×640`)
- **Backend / Database**: Supabase Auth & PostgreSQL (`@supabase/supabase-js`), dengan fallback `localStorage` untuk mode demo

## 4. Instalasi & Menjalankan
```bash
npm install
npm run dev
```
Buka `http://localhost:5173`.

## 5. Konfigurasi Supabase
1. Salin `.env.example` menjadi `.env.local` dan isi `VITE_SUPABASE_URL` serta `VITE_SUPABASE_ANON_KEY`.
2. Jalankan migrasi `supabase/migrations/0001_init.sql` dan `supabase/migrations/0002_profiles_and_rls.sql`.
3. Jalankan `supabase/seed.sql` (dapat di-regenerate via `npm run db:seed:sql`).
4. Deploy Edge Function `supabase/functions/admin-create-user/index.ts` jika menggunakan fitur pembuatan akun oleh Admin.

## 6. Role Pengguna
- **Admin**: Akses penuh workspace pemantauan, simulasi, Black Box, investigasi, dan manajemen pengguna (`/users`).
- **Petugas**: Akses workspace pemantauan, simulasi, Black Box, investigasi, dan pemrosesan laporan warga.
- **Warga**: Akses `CitizenPage` (informasi status wilayah, peta pemantauan, tinggi air, sirene, dan titik evakuasi).

## 7. Struktur Folder
```text
flowsafe/
├── docs/                  # Audit, arsitektur, Big-O, test case, naskah demo, artikel ilmiah, presentasi
├── scripts/               # generate-seed.mjs
├── supabase/
│   ├── functions/         # admin-create-user/index.ts
│   ├── migrations/        # 0001_init.sql, 0002_profiles_and_rls.sql
│   └── seed.sql
├── src/
│   ├── components/map/    # FictionalMap.jsx, MapLegend.jsx, MapInfoPanel.jsx
│   ├── contexts/          # SimContext.jsx, AuthContext.jsx
│   ├── data/mapData.js    # Master data peta fiksi 1000x640
│   ├── pages/             # Dashboard, LiveMonitoring, RiskAnalysis, BlackBox, Investigation, DeviceSimulation, DataStructureLab, Login, UserManagement
│   ├── services/          # simulationEngine.js, riskEngine.js, mapEngine.js, databaseService.js, supabaseClient.js
│   ├── structures/        # Stack, Queue, LinkedList, Tree, Graph, recursiveTraversal
│   └── utils/             # investigation.js, csv.js, levels.js
└── tests/                 # engine.test.mjs, map.test.mjs, dataStructures.test.mjs, benchmark.mjs
```

## 8. Enam Struktur Data Manual & Kompleksitas Big-O
1. **Stack (`src/structures/Stack.js`)** — Undo konfigurasi threshold & interval ($O(1)$ `push`/`pop`/`peek`).
2. **Queue (`src/structures/Queue.js`)** — Antrean laporan warga FIFO berbasis *linked nodes* ($O(1)$ `enqueue`/`dequeue`/`peek`).
3. **Doubly Linked List (`src/structures/LinkedList.js`)** — Daftar laporan aktif dinamis ($O(1)$ `append`/`prepend`/`removeFirst`/`removeLast`, $O(n)$ `find`/`removeBy`).
4. **Recursive Traversal (`src/structures/recursiveTraversal.js`)** — Penelusuran Pre-Order, Post-Order, pencarian node, pengumpulan daun, dan DFS graf ($O(n)$ / $O(V+E)$).
5. **Tree (`src/structures/Tree.js`)** — Hierarki `Wilayah → Zona → Permukiman → Sirene` ($O(n)$ traversal & pencarian).
6. **Weighted Graph (`src/structures/Graph.js`)** — Jaringan jalan & jembatan dengan BFS ($O(V+E)$), DFS ($O(V+E)$), dan Dijkstra ($O(V^2+E)$) untuk rute evakuasi alternatif.

## 9. Pengujian
```bash
npm test                 # engine.test.mjs (21 uji), map.test.mjs (11 uji), dataStructures.test.mjs (8 uji)
npm run bench            # Uji efisiensi Stack, Queue, LinkedList, Tree, Graph
npm run build            # Build produksi Vite
```

## 10. Kontribusi Anggota Kelompok
- `[DATA BELUM TERSEDIA — Diisi oleh tim mahasiswa]`

## 11. Referensi
1. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). *Introduction to Algorithms* (4th ed.). MIT Press.
2. React Documentation — `useSyncExternalStore` & Hooks (<https://react.dev>).
3. Supabase Documentation — Auth, Row Level Security, & Edge Functions (<https://supabase.com/docs>).
4. UN SDGs — Goal 11 & Goal 13 (<https://sdgs.un.org/goals>).
