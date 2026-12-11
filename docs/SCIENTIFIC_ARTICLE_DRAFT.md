# Draft Artikel Ilmiah

## Judul
**Implementasi Struktur Data Manual dan Algoritma Graf pada Prototipe Sistem Peringatan Dini Banjir Berbasis Web (FLOWSAFE)**

**Penulis:** `[DATA BELUM TERSEDIA — Nama Anggota 1, NIM]`, `[DATA BELUM TERSEDIA — Nama Anggota 2, NIM]`, `[DATA BELUM TERSEDIA — Nama Anggota 3, NIM]`  
**Dosen Pengampu:** `[DATA BELUM TERSEDIA — Nama Dosen Pengampu]`  
**Afiliasi:** Program Studi S1 Pendidikan Teknologi Informasi, Fakultas Teknik, Universitas Negeri Surabaya (UNESA)

---

## Abstrak (Bahasa Indonesia)
Keterlambatan penyampaian informasi kenaikan muka air sungai, ketidakteraturan pengelolaan laporan warga, dan tertutupnya akses jalan akibat genangan menjadi tantangan utama dalam respons darurat banjir. Penelitian ini merancang dan mengimplementasikan prototipe akademik berbasis web **FLOWSAFE** (*Integrated Flood Early Warning & Response System*) untuk mendukung pencapaian **SDG 11** dan **SDG 13**. Sistem mengimplementasikan enam struktur data dan teknik traversal secara manual menggunakan JavaScript tanpa bergantung pada pustaka algoritma pihak ketiga: *Stack* (LIFO) untuk *undo* konfigurasi *threshold*, *Queue* (FIFO) berbasis *linked nodes* untuk antrean laporan warga, *Doubly Linked List* untuk daftar laporan aktif, *Tree* dan traversal rekursif untuk penelusuran hierarki wilayah, serta *Weighted Graph* dengan algoritma Dijkstra untuk pencarian rute evakuasi alternatif saat jembatan tertutup. Seluruh kejadian dicatat ke modul *Black Box* bersifat *append-only* yang dilindungi *trigger* PostgreSQL. Hasil pengujian menunjukkan seluruh 21 uji *engine*, 11 uji validasi peta, dan 8 uji unit struktur data lulus (`0 gagal`), serta aplikasi berhasil dikompilasi melalui `vite build`.

**Kata Kunci:** Peringatan Dini Banjir, Struktur Data, Algoritma Dijkstra, *Append-Only Black Box*, SDG 11, SDG 13.

---

## Abstract (English)
Delayed floodwater propagation warnings, unstructured citizen report handling, and flooded road closures pose major challenges in flood emergency response. This study designs and implements **FLOWSAFE** (*Integrated Flood Early Warning & Response System*), a web-based academic prototype supporting **SDG 11** and **SDG 13**. Six data structures and traversal techniques are implemented manually in JavaScript: a LIFO *Stack* for configuration undo, a linked-node FIFO *Queue* for incoming citizen reports, a *Doubly Linked List* for active report management, an N-ary *Tree* with recursive traversal for regional hierarchy lookup, and a *Weighted Graph* using Dijkstra's algorithm for alternative evacuation routing. All events are recorded in an *append-only* Black Box protected by PostgreSQL triggers. Verification tests passed all 21 engine tests, 11 map validation tests, and 8 data structure unit tests (`0 failed`), and the production bundle compiled via `vite build`.

**Keywords:** Flood Early Warning System, Data Structures, Dijkstra's Algorithm, Append-Only Black Box, SDG 11, SDG 13.

---

## 1. Pendahuluan
Banjir merupakan bencana hidrometeorologi yang berdampak langsung pada permukiman dan infrastruktur transportasi. Sejalan dengan **SDG 11** (*Sustainable Cities and Communities*) dan **SDG 13** (*Climate Action*), dibutuhkan sistem simulasi peringatan dini yang tidak hanya menampilkan angka sensor, tetapi juga memodelkan propagasi hulu ke hilir, mengelola antrean laporan masyarakat, dan menentukan rute evakuasi aman secara otomatis.

## 2. Tinjauan Pustaka
Algoritma jalur terpendek Dijkstra pada graf berbobot telah banyak diterapkan untuk optimasi rute evakuasi bencana (Cormen et al., 2022). Sementara itu, penggunaan *Queue* FIFO berbasis *linked nodes* menjamin kompleksitas $O(1)$ pada antrean pesan, *Doubly Linked List* mendukung penghapusan dinamis, dan *Tree* memodelkan hierarki wilayah administratif secara alami.

## 3. Metode Penelitian & Perancangan Sistem
FLOWSAFE dibangun dengan arsitektur React 18 + Vite, peta SVG fiktif (`1000×640`), dan basis data PostgreSQL/Supabase (`Row Level Security` dan *trigger* `blackbox_block_mutation`). Sistem membagi pengguna menjadi tiga peran: **Admin**, **Petugas**, dan **Warga**.

## 4. Implementasi Struktur Data
1. **Stack (`src/structures/Stack.js`)**: `push`, `pop`, `peek` ($O(1)$) untuk fitur *undo* konfigurasi *threshold* dan interval simulasi.
2. **Queue (`src/structures/Queue.js`)**: `enqueue`, `dequeue` ($O(1)$) berbasis `QueueNode` untuk antrean laporan warga.
3. **Doubly Linked List (`src/structures/LinkedList.js`)**: `prepend`, `append`, `removeBy` untuk daftar laporan aktif.
4. **Tree & Traversal Rekursif (`src/structures/Tree.js`, `src/structures/recursiveTraversal.js`)**: Hierarki `Wilayah → Zona → Permukiman → Sirene` dengan `traverseTreePreOrder`, `traverseTreePostOrder`, `findInTreeRecursive`, dan `collectTreeLeaves` ($O(n)$).
5. **Weighted Graph (`src/structures/Graph.js`)**: `bfs`, `dfs` ($O(V+E)$), dan `dijkstra` ($O(V^2+E)$) pada `mapEngine.js` untuk menghindari ruas berstatus `CLOSED` dan memberi penalti pada ruas `RISKY`.

## 5. Hasil Pengujian & Pembahasan
- **Engine Test (`npm run test:engine`)**: 21 lulus, 0 gagal.
- **Map Validation (`npm run test:map`)**: seluruh pemeriksaan lulus.
- **Data Structure Unit Test (`npm run test:structures`)**: 8 lulus, 0 gagal.
- **Benchmark (`npm run bench`)**: berhasil dijalankan untuk `Stack`, `Queue`, `LinkedList`, `Tree`, dan `Graph` (`[DATA BELUM TERSEDIA — angka ms aktual disalin dari terminal lokal]`).
- **Build (`npm run build`)**: berhasil dengan peringatan ukuran bundle JS `~1.008,86 kB`.

Pembahasan: Integrasi struktur data manual terbukti tidak hanya berjalan secara teoretis di halaman *Data Structure Laboratory* (`/structures`), tetapi juga menopang fitur operasional nyata tanpa merusak sifat *append-only* pada *Black Box*.

## 6. Kesimpulan
FLOWSAFE berhasil mengintegrasikan enam struktur data dan teknik traversal secara manual ke dalam prototipe sistem peringatan dini banjir dan respons evakuasi yang teruji secara fungsional.

## 7. Daftar Pustaka
1. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). *Introduction to Algorithms* (4th ed.). MIT Press.
2. Dijkstra, E. W. (1959). A note on two problems in connexion with graphs. *Numerische Mathematik*, 1(1), 269–271.
3. United Nations. (2015). *Transforming our world: The 2030 Agenda for Sustainable Development (SDG 11 & SDG 13)*.

---

## Rekomendasi Jurnal SINTA (Belum Submit)
> **Status:** Artikel ini masih berupa draf dan **belum disubmit** ke jurnal mana pun.

1. **Jurnal Pendidikan Teknologi dan Kejuruan (JPTK) / Jurnal IT-Edu UNESA** (SINTA 3–4, relevan dengan Prodi Pendidikan Teknologi Informasi UNESA; cek template & biaya publikasi di portal resmi jurnal OJS UNESA: `https://ejournal.unesa.ac.id`).
2. **Jurnal Sistem Informasi / Teknologi Informasi (JISKA / JNTETI / RESTI)** (SINTA 2–4, relevan dengan implementasi sistem informasi peringatan dini & algoritma graf; cek ketentuan penulis pada laman resmi masing-masing jurnal).
