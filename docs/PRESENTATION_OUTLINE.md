# Outline Presentasi FLOWSAFE (18 Slide)

1. **Slide 1 — Judul**: FLOWSAFE (*Detect Early. Inform Faster. Save Lives.*), `[DATA BELUM TERSEDIA — Nama & NIM]`, `[Nama Dosen Pengampu]`, S1 PTI UNESA.
2. **Slide 2 — Latar Belakang**: Risiko banjir hulu→hilir, kendala pelaporan warga, dan penutupan akses jalan.
3. **Slide 3 — Rumusan Masalah**: Pemodelan 8 sensor, penerapan 6 struktur data manual, dan keamanan audit log.
4. **Slide 4 — Tujuan**: Prototipe sistem peringatan dini banjir & respons evakuasi berbasis web.
5. **Slide 5 — Keterkaitan SDGs**: Kontribusi terhadap **SDG 11** (*Sustainable Cities*) dan **SDG 13** (*Climate Action*).
6. **Slide 6 — Solusi FLOWSAFE**: Fitur pemantauan, peta fiksi SVG, Black Box append-only, dan Data Structure Lab.
7. **Slide 7 — Arsitektur Sistem**: React 18 + Vite, `SimContext`, `simulationEngine`, `riskEngine`, `mapEngine`, `src/structures/`.
8. **Slide 8 — Database Multi-User**: PostgreSQL/Supabase (`0001_init.sql`, `0002_profiles_and_rls.sql`), RLS, dan trigger `blackbox_block_mutation`.
9. **Slide 9 — Stack (LIFO)**: Implementasi `Stack.js` ($O(1)$) untuk Undo Konfigurasi di `RiskAnalysis.jsx`.
10. **Slide 10 — Queue (FIFO)**: Implementasi `Queue.js` berbasis *linked nodes* ($O(1)$) untuk Antrean Laporan Warga.
11. **Slide 11 — Linked List**: Implementasi `LinkedList.js` (*Doubly Linked List*) untuk Daftar Laporan Aktif.
12. **Slide 12 — Recursion**: `recursiveTraversal.js` (Pre-Order, Post-Order, `findInTreeRecursive`, `collectTreeLeaves`, `findAllPathsRecursive`).
13. **Slide 13 — Tree**: `Tree.js` (N-ary Tree) untuk Hierarki `Wilayah → Zona → Permukiman → Sirene`.
14. **Slide 14 — Graph**: `Graph.js` (*adjacency list* + BFS, DFS, Dijkstra $O(V^2+E)$) untuk Rute Evakuasi Alternatif.
15. **Slide 15 — Demo Fitur & Data Structure Lab**: Cuplikan `/monitoring` dan `/structures`.
16. **Slide 16 — Pengujian**: `npm test` (21 engine, 11 map, 8 struktur data), `npm run bench`, dan `npm run build`.
17. **Slide 17 — Hasil & Pembahasan**: Ketercapaian integrasi nyata struktur data & pembatasan prototipe.
18. **Slide 18 — Kesimpulan & Saran**: Ringkasan dan rencana pengembangan lanjut.
