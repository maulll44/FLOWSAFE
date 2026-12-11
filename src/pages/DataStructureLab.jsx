import { useRef, useState } from 'react';
import {
  Layers,
  ListOrdered,
  Link2,
  GitBranch,
  Share2,
  RotateCcw,
  Play,
} from 'lucide-react';
import { Card, SimTag, btn } from '../components/common/ui';
import {
  Stack,
  Queue,
  LinkedList,
  Tree,
  Graph,
  traverseTreePreOrder,
  traverseTreePostOrder,
  findInTreeRecursive,
  collectTreeLeaves,
  dfsGraphRecursive,
  findAllPathsRecursive,
  traverseLinkedListRecursive,
} from '../structures/index.js';

const TABS = [
  { id: 'stack', label: 'Stack (LIFO)', icon: Layers },
  { id: 'queue', label: 'Queue (FIFO)', icon: ListOrdered },
  { id: 'linkedlist', label: 'Linked List', icon: Link2 },
  { id: 'tree', label: 'Tree & Rekursif', icon: GitBranch },
  { id: 'graph', label: 'Graph & Evakuasi', icon: Share2 },
];

const METADATA = {
  stack: {
    title: 'Stack (Last-In, First-Out)',
    role: 'Digunakan di FLOWSAFE untuk Undo Konfigurasi Threshold & Interval pada engine simulasi.',
    bigO: [
      ['push(val)', 'O(1) amortized', 'O(1)'],
      ['pop()', 'O(1)', 'O(1)'],
      ['peek()', 'O(1)', 'O(1)'],
      ['toArray()', 'O(n)', 'O(n)'],
    ],
    pros: [
      'Operasi push, pop, dan peek sangat cepat (O(1)).',
      'Sederhana dan ideal untuk mekanisme undo/redo serta pelacakan state mundur.',
    ],
    cons: [
      'Tidak mendukung akses acak ke elemen tengah tanpa membongkar elemen di atasnya.',
      'Kapasitas memori perlu dibatasi jika riwayat undo tidak pernah dibersihkan.',
    ],
  },
  queue: {
    title: 'Queue (First-In, First-Out)',
    role: 'Digunakan di FLOWSAFE untuk antrean laporan warga masuk dan traversal BFS pada graf/pohon.',
    bigO: [
      ['enqueue(val)', 'O(1)', 'O(1)'],
      ['dequeue()', 'O(1)', 'O(1)'],
      ['peek()', 'O(1)', 'O(1)'],
      ['toArray()', 'O(n)', 'O(n)'],
    ],
    pros: [
      'Implementasi linked-node menjamin enqueue dan dequeue O(1) murni tanpa geser indeks.',
      'Menjaga keadilan urutan pemrosesan (siapa melapor lebih dulu diproses lebih dulu).',
    ],
    cons: [
      'Hanya elemen paling depan (front) yang dapat diakses/diambil langsung.',
      'Pencarian elemen tertentu membutuhkan O(n).',
    ],
  },
  linkedlist: {
    title: 'Doubly Linked List',
    role: 'Digunakan di FLOWSAFE untuk daftar laporan warga aktif yang sering ditambah di depan dan dihapus berdasarkan ID.',
    bigO: [
      ['append / prepend', 'O(1)', 'O(1)'],
      ['removeFirst / removeLast', 'O(1)', 'O(1)'],
      ['insertAt / getAt', 'O(n)', 'O(1)'],
      ['removeBy / find', 'O(n)', 'O(1)'],
    ],
    pros: [
      'Penambahan di ujung (head/tail) dan penghapusan ujung berjalan O(1) tanpa realokasi memori.',
      'Pointer dua arah (prev/next) memudahkan penelusuran maju maupun mundur.',
    ],
    cons: [
      'Akses berdasarkan indeks membutuhkan traversal O(n) (tidak O(1) seperti array).',
      'Membutuhkan memori ekstra per node untuk menyimpan pointer prev dan next.',
    ],
  },
  tree: {
    title: 'Tree & Recursive Traversal',
    role: 'Digunakan di FLOWSAFE untuk hierarki Wilayah → Zona → Permukiman → Sirene serta pencarian rekursif.',
    bigO: [
      ['find / addChild / remove', 'O(n)', 'O(h)'],
      ['traversePreOrder / PostOrder', 'O(n)', 'O(h)'],
      ['traverseBFS (Queue)', 'O(n)', 'O(w)'],
      ['collectTreeLeaves / getHeight', 'O(n)', 'O(h)'],
    ],
    pros: [
      'Memodelkan hubungan bertingkat (wilayah → zona → permukiman → sirene) secara alami.',
      'Traversal rekursif ringkas untuk menghitung agregasi, mencari node, dan mengumpulkan daun.',
    ],
    cons: [
      'Jika pohon sangat dalam (skewed), rekursi dapat memakan call stack O(n).',
      'Pencarian tanpa indeks tambahan memerlukan penelusuran O(n).',
    ],
  },
  graph: {
    title: 'Weighted Graph & Shortest Path',
    role: 'Digunakan di FLOWSAFE untuk memodelkan jaringan jalan & jembatan serta mencari rute evakuasi terpendek (Dijkstra).',
    bigO: [
      ['addVertex / addEdge', 'O(1)', 'O(1)'],
      ['bfs / dfs', 'O(V + E)', 'O(V)'],
      ['dijkstra (linear scan)', 'O(V² + E)', 'O(V)'],
      ['findAllPathsRecursive', 'O(V!) worst', 'O(V)'],
    ],
    pros: [
      'Mampu memodelkan rute alternatif, siklus jalan, jembatan tertutup, dan bobot jarak.',
      'Dijkstra menemukan rute teraman/terpendek secara deterministik saat ada ruas yang diblokir.',
    ],
    cons: [
      'Implementasi Dijkstra dengan linear scan adalah O(V²); untuk graf sangat besar perlu Min-Heap.',
      'Pencarian seluruh jalur (findAllPathsRecursive) bersifat eksponensial pada graf padat.',
    ],
  },
};

function createSampleTree() {
  const tree = new Tree('REGION', { type: 'Wilayah', name: 'Desa Tirtamulya' });
  tree.addChild('REGION', 'Z01', { type: 'Zona', name: 'Zona Hulu' });
  tree.addChild('REGION', 'Z02', { type: 'Zona', name: 'Zona Hilir' });
  tree.addChild('Z01', 'K01', { type: 'Permukiman', name: 'Sumber Rejo' });
  tree.addChild('Z01', 'K02', { type: 'Permukiman', name: 'Bantaran' });
  tree.addChild('K02', 'SR02', { type: 'Sirene', name: 'Sirene Bantaran' });
  tree.addChild('Z02', 'K04', { type: 'Permukiman', name: 'Mekar Sari' });
  return tree;
}

const SAMPLE_GRAPH_NODES = {
  N01: { x: 60, y: 70, label: 'N01 (Permukiman)' },
  N02: { x: 200, y: 50, label: 'N02 (Jembatan)' },
  N03: { x: 200, y: 170, label: 'N03 (Jalur Selatan)' },
  N04: { x: 350, y: 110, label: 'N04 (Posko Timur)' },
};

function createSampleGraph() {
  const g = new Graph();
  Object.entries(SAMPLE_GRAPH_NODES).forEach(([id, data]) => g.addVertex(id, data));
  g.addEdge('N01', 'N02', 5, { meta: { id: 'R_BRIDGE', label: 'Jembatan (5)' } });
  g.addEdge('N02', 'N04', 5, { meta: { id: 'R_NORTH', label: 'Utara (5)' } });
  g.addEdge('N01', 'N03', 8, { meta: { id: 'R_ALT1', label: 'Alternatif 1 (8)' } });
  g.addEdge('N03', 'N04', 8, { meta: { id: 'R_ALT2', label: 'Alternatif 2 (8)' } });
  g.addEdge('N02', 'N03', 4, { meta: { id: 'R_LINK', label: 'Penghubung (4)' } });
  return g;
}

export default function DataStructureLab() {
  const [tab, setTab] = useState('stack');

  // --- STACK ---
  const stackRef = useRef(new Stack());
  const [stackItems, setStackItems] = useState([]);
  const [stackInput, setStackInput] = useState('Threshold [150,200,250]');
  const [stackOut, setStackOut] = useState('Belum ada operasi.');

  const syncStack = (msg) => {
    setStackItems(stackRef.current.toArray());
    setStackOut(msg);
  };

  // --- QUEUE ---
  const queueRef = useRef(new Queue());
  const [queueItems, setQueueItems] = useState([]);
  const [queueInput, setQueueInput] = useState('Laporan K02: Air naik');
  const [queueOut, setQueueOut] = useState('Belum ada operasi.');

  const syncQueue = (msg) => {
    setQueueItems(queueRef.current.toArray());
    setQueueOut(msg);
  };

  // --- LINKED LIST ---
  const listRef = useRef(new LinkedList());
  const [listItems, setListItems] = useState([]);
  const [listInput, setListInput] = useState('Laporan #101');
  const [listIndex, setListIndex] = useState('0');
  const [listOut, setListOut] = useState('Belum ada operasi.');

  const syncList = (msg) => {
    setListItems(listRef.current.toArray());
    setListOut(msg);
  };

  // --- TREE & RECURSIVE ---
  const treeRef = useRef(createSampleTree());
  const [, setTreeTick] = useState(0);
  const [treeParent, setTreeParent] = useState('Z02');
  const [treeNodeId, setTreeNodeId] = useState('K05');
  const [treeNodeName, setTreeNodeName] = useState('Muara Indah');
  const [treeQuery, setTreeQuery] = useState('SR02');
  const [treeOut, setTreeOut] = useState('Tree siap ditelusuri secara rekursif.');

  const treeNodesPre = [];
  traverseTreePreOrder(treeRef.current.root, (node, depth) => {
    treeNodesPre.push({ id: node.id, depth, ...node.value });
  });

  // --- GRAPH ---
  const graphRef = useRef(createSampleGraph());
  const [blockedBridge, setBlockedBridge] = useState(false);
  const [graphStart, setGraphStart] = useState('N01');
  const [graphEnd, setGraphEnd] = useState('N04');
  const [graphPath, setGraphPath] = useState([]);
  const [graphOut, setGraphOut] = useState('Pilih operasi graf atau jalankan Dijkstra.');

  const meta = METADATA[tab];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-[#26372b]">Data Structure Laboratory</h1>
          <SimTag />
        </div>
        <span className="text-xs text-[#687568]">
          Eksekusi langsung kelas &amp; fungsi manual di <code>src/structures/</code>
        </span>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`${btn} flex items-center gap-1.5 ${
              tab === id ? 'ring-2 ring-[#66845a] bg-[#f0f3eb] font-semibold' : ''
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Interactive Workspace */}
      {tab === 'stack' && (
        <Card title={meta.title} subtitle={meta.role}>
          <div className="flex flex-wrap gap-2">
            <input
              value={stackInput}
              onChange={(e) => setStackInput(e.target.value)}
              placeholder="Nilai elemen..."
              className="min-w-48 flex-1 rounded border border-[#dce4d7] bg-white px-2 py-1 text-xs"
            />
            <button
              type="button"
              className={btn}
              onClick={() => {
                if (!stackInput.trim()) return;
                stackRef.current.push(stackInput.trim());
                syncStack(`push("${stackInput.trim()}") → size = ${stackRef.current.size()}`);
              }}
            >
              Push
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const popped = stackRef.current.pop();
                syncStack(`pop() → ${popped === undefined ? 'undefined (kosong)' : `"${popped}"`}`);
              }}
            >
              Pop
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const top = stackRef.current.peek();
                setStackOut(`peek() → ${top === undefined ? 'undefined (kosong)' : `"${top}"`}`);
              }}
            >
              Peek
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                stackRef.current.clear();
                syncStack('clear() → stack dikosongkan');
              }}
            >
              Clear
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                stackRef.current.clear();
                ['Threshold [150,200,250]', 'Interval 3000ms', 'Threshold [130,190,240]'].forEach(
                  (v) => stackRef.current.push(v)
                );
                syncStack('Contoh data konfigurasi dimuat ke Stack.');
              }}
            >
              <RotateCcw size={12} className="inline mr-1" />
              Contoh FLOWSAFE
            </button>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#dce4d7] bg-[#f8faf6] p-3">
              <div className="mb-2 text-xs font-semibold text-[#687568]">
                Visualisasi Stack (TOP di atas · size: {stackItems.length})
              </div>
              {stackItems.length === 0 ? (
                <div className="py-6 text-center text-xs text-[#98a195]">Stack kosong</div>
              ) : (
                <div className="flex flex-col-reverse gap-1.5">
                  {stackItems.map((item, idx) => (
                    <div
                      key={`${idx}-${item}`}
                      className={`flex items-center justify-between rounded border px-3 py-1.5 text-xs ${
                        idx === stackItems.length - 1
                          ? 'border-[#66845a] bg-[#e9f0e4] font-semibold text-[#26372b]'
                          : 'border-[#dce4d7] bg-white text-[#405b3b]'
                      }`}
                    >
                      <span>{String(item)}</span>
                      {idx === stackItems.length - 1 && (
                        <span className="rounded bg-[#66845a] px-1.5 py-0.5 text-[10px] text-white">
                          TOP
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#dce4d7] bg-white p-3 text-xs">
              <div className="mb-1 font-semibold text-[#26372b]">Output Operasi</div>
              <pre className="whitespace-pre-wrap rounded bg-[#f0f3eb] p-2 text-[#26372b]">{stackOut}</pre>
            </div>
          </div>
        </Card>
      )}

      {tab === 'queue' && (
        <Card title={meta.title} subtitle={meta.role}>
          <div className="flex flex-wrap gap-2">
            <input
              value={queueInput}
              onChange={(e) => setQueueInput(e.target.value)}
              placeholder="Data antrean..."
              className="min-w-48 flex-1 rounded border border-[#dce4d7] bg-white px-2 py-1 text-xs"
            />
            <button
              type="button"
              className={btn}
              onClick={() => {
                if (!queueInput.trim()) return;
                queueRef.current.enqueue(queueInput.trim());
                syncQueue(`enqueue("${queueInput.trim()}") → size = ${queueRef.current.size()}`);
              }}
            >
              Enqueue
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const front = queueRef.current.dequeue();
                syncQueue(`dequeue() → ${front === undefined ? 'undefined (kosong)' : `"${front}"`}`);
              }}
            >
              Dequeue
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const front = queueRef.current.peek();
                setQueueOut(`peek() → ${front === undefined ? 'undefined (kosong)' : `"${front}"`}`);
              }}
            >
              Peek
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                queueRef.current.clear();
                syncQueue('clear() → antrean dikosongkan');
              }}
            >
              Clear
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                queueRef.current.clear();
                ['Warga K01: Tanggul rembes', 'Warga K02: Air naik 20cm', 'Warga K04: Jalan tergenang'].forEach(
                  (v) => queueRef.current.enqueue(v)
                );
                syncQueue('Contoh antrean laporan warga dimuat.');
              }}
            >
              <RotateCcw size={12} className="inline mr-1" />
              Contoh FLOWSAFE
            </button>
          </div>

          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-[#dce4d7] bg-[#f8faf6] p-3">
              <div className="mb-2 text-xs font-semibold text-[#687568]">
                Visualisasi Queue (FRONT → BACK · size: {queueItems.length})
              </div>
              {queueItems.length === 0 ? (
                <div className="py-4 text-center text-xs text-[#98a195]">Queue kosong</div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  {queueItems.map((item, idx) => (
                    <div key={`${idx}-${item}`} className="flex items-center gap-2">
                      <div
                        className={`rounded border px-3 py-1.5 text-xs ${
                          idx === 0
                            ? 'border-[#66845a] bg-[#e9f0e4] font-semibold'
                            : 'border-[#dce4d7] bg-white'
                        }`}
                      >
                        {idx === 0 && <span className="mr-1 text-[10px] text-[#66845a]">[FRONT]</span>}
                        {String(item)}
                        {idx === queueItems.length - 1 && (
                          <span className="ml-1 text-[10px] text-[#687568]">[BACK]</span>
                        )}
                      </div>
                      {idx < queueItems.length - 1 && <span className="text-[#687568]">→</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#dce4d7] bg-white p-3 text-xs">
              <div className="mb-1 font-semibold text-[#26372b]">Output Operasi</div>
              <pre className="whitespace-pre-wrap rounded bg-[#f0f3eb] p-2 text-[#26372b]">{queueOut}</pre>
            </div>
          </div>
        </Card>
      )}

      {tab === 'linkedlist' && (
        <Card title={meta.title} subtitle={meta.role}>
          <div className="flex flex-wrap gap-2">
            <input
              value={listInput}
              onChange={(e) => setListInput(e.target.value)}
              placeholder="Nilai node..."
              className="min-w-40 flex-1 rounded border border-[#dce4d7] bg-white px-2 py-1 text-xs"
            />
            <input
              type="number"
              min="0"
              value={listIndex}
              onChange={(e) => setListIndex(e.target.value)}
              className="w-16 rounded border border-[#dce4d7] bg-white px-2 py-1 text-xs"
              title="Indeks untuk insertAt / getAt"
            />
            <button
              type="button"
              className={btn}
              onClick={() => {
                if (!listInput.trim()) return;
                listRef.current.append(listInput.trim());
                syncList(`append("${listInput.trim()}") → size = ${listRef.current.size()}`);
              }}
            >
              Append
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                if (!listInput.trim()) return;
                listRef.current.prepend(listInput.trim());
                syncList(`prepend("${listInput.trim()}") → size = ${listRef.current.size()}`);
              }}
            >
              Prepend
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                try {
                  listRef.current.insertAt(Number(listIndex), listInput.trim());
                  syncList(`insertAt(${listIndex}, "${listInput.trim()}") berhasil.`);
                } catch (err) {
                  setListOut(`Error: ${err.message}`);
                }
              }}
            >
              Insert At
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const v = listRef.current.removeFirst();
                syncList(`removeFirst() → ${v ?? 'undefined'}`);
              }}
            >
              Remove First
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const v = listRef.current.removeLast();
                syncList(`removeLast() → ${v ?? 'undefined'}`);
              }}
            >
              Remove Last
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const visited = [];
                traverseLinkedListRecursive(listRef.current.head, (val, idx) =>
                  visited.push(`[${idx}] ${val}`)
                );
                setListOut(`Traversal rekursif: ${visited.join(' → ') || '(kosong)'}`);
              }}
            >
              Traversal Rekursif
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                listRef.current.clear();
                ['S01 Hulu', 'S03 Tengah', 'S06 Hilir', 'S08 Muara'].forEach((v) =>
                  listRef.current.append(v)
                );
                syncList('Contoh rantai stasiun dimuat ke Doubly Linked List.');
              }}
            >
              <RotateCcw size={12} className="inline mr-1" />
              Contoh FLOWSAFE
            </button>
          </div>

          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-[#dce4d7] bg-[#f8faf6] p-3">
              <div className="mb-2 text-xs font-semibold text-[#687568]">
                Visualisasi Node (HEAD ⇄ ... ⇄ TAIL · size: {listItems.length})
              </div>
              {listItems.length === 0 ? (
                <div className="py-4 text-center text-xs text-[#98a195]">LinkedList kosong</div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  {listItems.map((item, idx) => (
                    <div key={`${idx}-${item}`} className="flex items-center gap-2">
                      <div className="rounded border border-[#dce4d7] bg-white px-3 py-1.5 text-xs">
                        {idx === 0 && <span className="mr-1 text-[10px] font-bold text-[#66845a]">HEAD</span>}
                        <span>{String(item)}</span>
                        {idx === listItems.length - 1 && (
                          <span className="ml-1 text-[10px] font-bold text-[#687568]">TAIL</span>
                        )}
                      </div>
                      {idx < listItems.length - 1 && <span className="text-[#687568]">⇄</span>}
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-2 text-[11px] text-[#687568]">
                Urutan mundur (<code>toArrayReverse()</code>): {listRef.current.toArrayReverse().join(' ← ') || '—'}
              </div>
            </div>

            <div className="rounded-xl border border-[#dce4d7] bg-white p-3 text-xs">
              <div className="mb-1 font-semibold text-[#26372b]">Output Operasi</div>
              <pre className="whitespace-pre-wrap rounded bg-[#f0f3eb] p-2 text-[#26372b]">{listOut}</pre>
            </div>
          </div>
        </Card>
      )}

      {tab === 'tree' && (
        <Card title={meta.title} subtitle={meta.role}>
          <div className="flex flex-wrap gap-2">
            <input
              value={treeParent}
              onChange={(e) => setTreeParent(e.target.value)}
              placeholder="Parent ID"
              className="w-24 rounded border border-[#dce4d7] bg-white px-2 py-1 text-xs"
            />
            <input
              value={treeNodeId}
              onChange={(e) => setTreeNodeId(e.target.value)}
              placeholder="Node ID baru"
              className="w-24 rounded border border-[#dce4d7] bg-white px-2 py-1 text-xs"
            />
            <input
              value={treeNodeName}
              onChange={(e) => setTreeNodeName(e.target.value)}
              placeholder="Nama node"
              className="min-w-36 flex-1 rounded border border-[#dce4d7] bg-white px-2 py-1 text-xs"
            />
            <button
              type="button"
              className={btn}
              onClick={() => {
                try {
                  treeRef.current.addChild(treeParent.trim(), treeNodeId.trim(), {
                    type: 'Node',
                    name: treeNodeName.trim() || treeNodeId.trim(),
                  });
                  setTreeTick((t) => t + 1);
                  setTreeOut(`addChild("${treeParent}", "${treeNodeId}") berhasil.`);
                } catch (err) {
                  setTreeOut(`Error: ${err.message}`);
                }
              }}
            >
              Add Child
            </button>
            <input
              value={treeQuery}
              onChange={(e) => setTreeQuery(e.target.value)}
              placeholder="Cari ID..."
              className="w-24 rounded border border-[#dce4d7] bg-white px-2 py-1 text-xs"
            />
            <button
              type="button"
              className={btn}
              onClick={() => {
                const found = findInTreeRecursive(
                  treeRef.current.root,
                  (n) => n.id.toLowerCase() === treeQuery.trim().toLowerCase()
                );
                const path = found ? treeRef.current.getPathTo(found.id) : null;
                setTreeOut(
                  found
                    ? `Ditemukan: ${found.id} (${found.value?.name}) · Path: ${path?.join(' → ')}`
                    : `Node "${treeQuery}" tidak ditemukan.`
                );
              }}
            >
              Find (Rekursif)
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const order = [];
                traverseTreePreOrder(treeRef.current.root, (n) => order.push(n.id));
                setTreeOut(`Pre-Order Rekursif: ${order.join(' → ')}`);
              }}
            >
              Pre-Order
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const order = [];
                traverseTreePostOrder(treeRef.current.root, (n) => order.push(n.id));
                setTreeOut(`Post-Order Rekursif: ${order.join(' → ')}`);
              }}
            >
              Post-Order
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const order = treeRef.current.traverseBFS().map((n) => n.id);
                setTreeOut(`BFS (Queue): ${order.join(' → ')}`);
              }}
            >
              BFS
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const leaves = collectTreeLeaves(treeRef.current.root).map((n) => n.id);
                setTreeOut(`Daun (Rekursif): ${leaves.join(', ')}`);
              }}
            >
              Collect Leaves
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                treeRef.current = createSampleTree();
                setTreeTick((t) => t + 1);
                setTreeOut('Contoh hierarki Desa Tirtamulya dimuat ulang.');
              }}
            >
              <RotateCcw size={12} className="inline mr-1" />
              Reset
            </button>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#dce4d7] bg-[#f8faf6] p-3">
              <div className="mb-2 text-xs font-semibold text-[#687568]">
                Visualisasi Tree (total: {treeRef.current.size()} node · tinggi: {treeRef.current.getHeight()})
              </div>
              <div className="max-h-60 space-y-1 overflow-auto">
                {treeNodesPre.map((n) => (
                  <div
                    key={n.id}
                    className="rounded border border-[#dce4d7] bg-white px-2.5 py-1 text-xs"
                    style={{ marginLeft: `${n.depth * 16}px` }}
                  >
                    <span className="mr-1.5 text-[10px] font-bold text-[#66845a]">[{n.type}]</span>
                    <b>{n.name}</b> <span className="text-[#98a195]">({n.id})</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#dce4d7] bg-white p-3 text-xs">
              <div className="mb-1 font-semibold text-[#26372b]">Output Operasi</div>
              <pre className="whitespace-pre-wrap rounded bg-[#f0f3eb] p-2 text-[#26372b]">{treeOut}</pre>
            </div>
          </div>
        </Card>
      )}

      {tab === 'graph' && (
        <Card title={meta.title} subtitle={meta.role}>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={graphStart}
              onChange={(e) => setGraphStart(e.target.value)}
              className="rounded border border-[#dce4d7] bg-white px-2 py-1 text-xs"
            >
              {Object.keys(SAMPLE_GRAPH_NODES).map((id) => (
                <option key={id} value={id}>Asal: {id}</option>
              ))}
            </select>
            <select
              value={graphEnd}
              onChange={(e) => setGraphEnd(e.target.value)}
              className="rounded border border-[#dce4d7] bg-white px-2 py-1 text-xs"
            >
              {Object.keys(SAMPLE_GRAPH_NODES).map((id) => (
                <option key={id} value={id}>Tujuan: {id}</option>
              ))}
            </select>
            <label className="flex items-center gap-1.5 text-xs text-[#405b3b]">
              <input
                type="checkbox"
                checked={blockedBridge}
                onChange={(e) => {
                  setBlockedBridge(e.target.checked);
                  setGraphPath([]);
                }}
              />
              Tutup Jembatan (N01–N02)
            </label>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const res = graphRef.current.dijkstra(graphStart, graphEnd, {
                  edgeWeight: (edge) =>
                    blockedBridge && edge.meta?.id === 'R_BRIDGE' ? Infinity : edge.weight,
                });
                if (!res) {
                  setGraphPath([]);
                  setGraphOut('Dijkstra: Tidak ada rute tersedia.');
                } else {
                  setGraphPath(res.path);
                  setGraphOut(
                    `Dijkstra Jalur Terpendek: ${res.path.join(' → ')} (jarak: ${res.distance})`
                  );
                }
              }}
            >
              <Play size={12} className="inline mr-1" />
              Dijkstra
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const order = graphRef.current.bfs(graphStart);
                setGraphPath(order);
                setGraphOut(`BFS (Queue): ${order.join(' → ')}`);
              }}
            >
              BFS
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const visited = [];
                dfsGraphRecursive(graphRef.current, graphStart, (id) => visited.push(id));
                setGraphPath(visited);
                setGraphOut(`DFS Rekursif: ${visited.join(' → ')}`);
              }}
            >
              DFS Rekursif
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const paths = findAllPathsRecursive(graphRef.current, graphStart, graphEnd, {
                  edgeFilter: (edge) => !(blockedBridge && edge.meta?.id === 'R_BRIDGE'),
                });
                setGraphOut(
                  `Semua jalur rekursif (${paths.length}):\n${paths
                    .map((p) => p.join(' → '))
                    .join('\n')}`
                );
              }}
            >
              Semua Jalur (Rekursif)
            </button>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#dce4d7] bg-[#f8faf6] p-3">
              <div className="mb-2 text-xs font-semibold text-[#687568]">
                Visualisasi Graf Jalan &amp; Jembatan (terhubung: {graphRef.current.isConnected() ? 'Ya' : 'Tidak'})
              </div>
              <svg viewBox="0 0 420 220" className="w-full rounded-lg border border-[#dce4d7] bg-white">
                {graphRef.current.getVertices().flatMap((from) =>
                  graphRef.current
                    .getNeighbors(from)
                    .filter((edge) => from < edge.to)
                    .map((edge) => {
                      const a = SAMPLE_GRAPH_NODES[from];
                      const b = SAMPLE_GRAPH_NODES[edge.to];
                      const isBridgeBlocked = blockedBridge && edge.meta?.id === 'R_BRIDGE';
                      const onPath = graphPath.some(
                        (id, i) =>
                          i < graphPath.length - 1 &&
                          ((id === from && graphPath[i + 1] === edge.to) ||
                            (id === edge.to && graphPath[i + 1] === from))
                      );
                      return (
                        <g key={`${from}-${edge.to}`}>
                          <line
                            x1={a.x}
                            y1={a.y}
                            x2={b.x}
                            y2={b.y}
                            stroke={isBridgeBlocked ? '#dc2626' : onPath ? '#16a34a' : '#94a3b8'}
                            strokeWidth={onPath ? 4 : 2}
                            strokeDasharray={isBridgeBlocked ? '5 4' : undefined}
                          />
                          <text
                            x={(a.x + b.x) / 2}
                            y={(a.y + b.y) / 2 - 6}
                            fontSize="9"
                            fill="#475569"
                            textAnchor="middle"
                          >
                            w={edge.weight}
                          </text>
                        </g>
                      );
                    })
                )}
                {Object.entries(SAMPLE_GRAPH_NODES).map(([id, pt]) => {
                  const active = graphPath.includes(id);
                  return (
                    <g key={id}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="14"
                        fill={active ? '#16a34a' : '#66845a'}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y={pt.y + 3}
                        fontSize="10"
                        fontWeight="700"
                        fill="#ffffff"
                        textAnchor="middle"
                      >
                        {id}
                      </text>
                      <text
                        x={pt.x}
                        y={pt.y + 26}
                        fontSize="9"
                        fill="#334155"
                        textAnchor="middle"
                      >
                        {pt.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="rounded-xl border border-[#dce4d7] bg-white p-3 text-xs">
              <div className="mb-1 font-semibold text-[#26372b]">Output Operasi</div>
              <pre className="whitespace-pre-wrap rounded bg-[#f0f3eb] p-2 text-[#26372b]">{graphOut}</pre>
            </div>
          </div>
        </Card>
      )}

      {/* Big-O, Kelebihan, & Keterbatasan */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card title="Kompleksitas Big-O">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-[#687568]">
                <th className="py-1">Operasi</th>
                <th>Waktu</th>
                <th>Ruang</th>
              </tr>
            </thead>
            <tbody>
              {meta.bigO.map(([op, time, space]) => (
                <tr key={op} className="border-t border-[#e7ebe2]">
                  <td className="py-1.5 font-mono text-[11px]">{op}</td>
                  <td>{time}</td>
                  <td>{space}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card title="Kelebihan">
          <ul className="list-disc space-y-1.5 pl-4 text-xs text-[#405b3b]">
            {meta.pros.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </Card>

        <Card title="Keterbatasan">
          <ul className="list-disc space-y-1.5 pl-4 text-xs text-[#687568]">
            {meta.cons.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
