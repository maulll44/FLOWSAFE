import { performance } from 'node:perf_hooks';
import {
  Stack,
  Queue,
  LinkedList,
  Tree,
  Graph,
  traverseTreePreOrder,
} from '../src/structures/index.js';

function measure(label, fn) {
  const start = performance.now();
  fn();
  const elapsed = performance.now() - start;
  console.log(`${label.padEnd(42)} : ${elapsed.toFixed(3)} ms`);
}

console.log('\n=== FLOWSAFE DATA STRUCTURE EFFICIENCY BENCHMARK ===\n');

for (const n of [1000, 10000, 50000]) {
  console.log(`--- N = ${n} ---`);

  measure(`Stack push + pop (${n})`, () => {
    const s = new Stack();
    for (let i = 0; i < n; i += 1) s.push(i);
    for (let i = 0; i < n; i += 1) s.pop();
  });

  measure(`Queue enqueue + dequeue (${n})`, () => {
    const q = new Queue();
    for (let i = 0; i < n; i += 1) q.enqueue(i);
    for (let i = 0; i < n; i += 1) q.dequeue();
  });

  measure(`LinkedList append + removeFirst (${n})`, () => {
    const l = new LinkedList();
    for (let i = 0; i < n; i += 1) l.append(i);
    for (let i = 0; i < n; i += 1) l.removeFirst();
  });
}

console.log('\n--- Tree & Graph ---');
measure('Tree build + PreOrder DFS (500 nodes)', () => {
  const tree = new Tree('N0', 'Root');
  for (let i = 1; i < 500; i += 1) {
    const parentId = `N${Math.floor((i - 1) / 3)}`;
    tree.addChild(parentId, `N${i}`, `Node ${i}`);
  }
  let count = 0;
  traverseTreePreOrder(tree.root, () => {
    count += 1;
  });
  if (count !== 500) throw new Error('Unexpected node count');
});

measure('Graph Dijkstra (200 vertices, ~600 edges)', () => {
  const g = new Graph();
  for (let i = 0; i < 200; i += 1) g.addVertex(`V${i}`);
  for (let i = 0; i < 199; i += 1) {
    g.addEdge(`V${i}`, `V${i + 1}`, (i % 7) + 1);
    if (i + 5 < 200) g.addEdge(`V${i}`, `V${i + 5}`, 10);
    if (i + 13 < 200) g.addEdge(`V${i}`, `V${i + 13}`, 15);
  }
  const res = g.dijkstra('V0', 'V199');
  if (!res || res.path[0] !== 'V0') throw new Error('Dijkstra failed');
});

console.log('\n=== BENCHMARK SELESAI ===\n');
