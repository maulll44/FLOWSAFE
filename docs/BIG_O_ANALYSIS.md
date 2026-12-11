# Analisis Kompleksitas Big-O FLOWSAFE

Analisis ini merangkum kompleksitas waktu (*Time Complexity*) dan ruang (*Space Complexity*) dari implementasi aktual pada direktori `src/structures/` dan penggunaannya di FLOWSAFE.

## 1. Stack (`src/structures/Stack.js`)
Digunakan untuk **Undo Konfigurasi** pada `simulationEngine.js` (`configUndoStack`) dan DFS iteratif di `Graph.js`.

| Operasi | Time Complexity | Space Complexity | Keterangan |
|---|---|---|---|
| `push(value)` | $O(1)$ amortized | $O(1)$ | Menambah ke ujung atas array internal |
| `pop()` | $O(1)$ | $O(1)$ | Mengambil elemen paling atas |
| `peek()` | $O(1)$ | $O(1)$ | Membaca elemen paling atas |
| `isEmpty()` / `size()` | $O(1)$ | $O(1)$ | Membaca panjang array |
| `toArray()` | $O(n)$ | $O(n)$ | Salinan dangkal untuk render UI |

## 2. Queue (`src/structures/Queue.js`)
Diimplementasikan dengan **linked nodes (`head` & `tail`)** — bukan `Array.shift()` — sehingga `dequeue` tidak menggeser elemen. Digunakan untuk **Antrean Laporan Warga** (`reportQueue`) dan **BFS** pada `Tree` & `Graph`.

| Operasi | Time Complexity | Space Complexity | Keterangan |
|---|---|---|---|
| `enqueue(value)` | $O(1)$ | $O(1)$ | Menambah node di `tail` |
| `dequeue()` | $O(1)$ | $O(1)$ | Menggeser pointer `head` ke `head.next` |
| `peek()` | $O(1)$ | $O(1)$ | Membaca `head.value` |
| `toArray()` | $O(n)$ | $O(n)$ | Iterasi dari `head` ke `tail` |

## 3. Doubly Linked List (`src/structures/LinkedList.js`)
Digunakan untuk **Daftar Laporan Warga Aktif** (`activeReports`) dengan pointer `prev` dan `next`.

| Operasi | Time Complexity | Space Complexity | Keterangan |
|---|---|---|---|
| `append(val)` / `prepend(val)` | $O(1)$ | $O(1)$ | Menggunakan pointer `tail` / `head` |
| `removeFirst()` / `removeLast()` | $O(1)$ | $O(1)$ | Pembaruan pointer ujung langsung |
| `insertAt(idx, val)` / `getAt(idx)` | $O(n)$ | $O(1)$ | Traversal dari ujung terdekat (`head` atau `tail`) |
| `removeBy(pred)` / `find(pred)` | $O(n)$ | $O(1)$ | Pencarian linear berdasarkan ID/predikat |
| `toArray()` / `toArrayReverse()` | $O(n)$ | $O(n)$ | Traversal maju atau mundur |

## 4. Tree (`src/structures/Tree.js`) & Recursive Traversal (`src/structures/recursiveTraversal.js`)
Digunakan untuk **Hierarki Wilayah** (`Wilayah → Zona → Permukiman → Sirene`) di `mapEngine.js`. ($n$ = jumlah node, $h$ = tinggi pohon, $w$ = lebar maksimum level).

| Operasi | Time Complexity | Space Complexity | Keterangan |
|---|---|---|---|
| `setRoot(id, val)` | $O(1)$ | $O(1)$ | Inisialisasi akar |
| `find(id)` / `addChild()` / `remove()` | $O(n)$ | $O(h)$ | Pencarian DFS rekursif |
| `traverseTreePreOrder` / `PostOrder` | $O(n)$ | $O(h)$ | Kedalaman call stack sebanding dengan tinggi pohon |
| `traverseBFS(visitor)` | $O(n)$ | $O(w)$ | Menggunakan `Queue` level-by-level |
| `collectTreeLeaves` / `getHeight` | $O(n)$ | $O(h)$ | Rekursif mengunjungi setiap node sekali |

## 5. Graph (`src/structures/Graph.js`)
Digunakan untuk **Jaringan Jalan & Pencarian Rute Evakuasi** pada `mapEngine.js`. ($V$ = jumlah simpul jalan, $E$ = jumlah ruas jalan).

| Operasi | Time Complexity | Space Complexity | Keterangan |
|---|---|---|---|
| `addVertex` / `addEdge` | $O(1)$ | $O(1)$ | Penyimpanan *adjacency list* berbasis `Map` |
| `removeEdge` | $O(\deg(u) + \deg(v))$ | $O(1)$ | Filter daftar ketetanggaan |
| `removeVertex` | $O(V + E)$ | $O(1)$ | Menghapus simpul dan seluruh sisi insiden |
| `bfs` / `dfs` / `isConnected` | $O(V + E)$ | $O(V)$ | Setiap simpul dan sisi dikunjungi maksimal 1 kali |
| `dijkstra` (linear scan) | $O(V^2 + E)$ | $O(V)$ | Pencarian simpul jarak minimum dengan iterasi `distances` |
| `findAllPathsRecursive` | $O(V!)$ worst-case | $O(V)$ | Backtracking seluruh jalur sederhana |
