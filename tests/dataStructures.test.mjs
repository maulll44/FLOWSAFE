import assert from 'node:assert/strict';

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
} from '../src/structures/index.js';

let pass = 0;
let fail = 0;

function test(name, fn) {
  try {
    fn();
    pass += 1;
    console.log(`PASS ${name}`);
  } catch (error) {
    fail += 1;
    console.error(`FAIL ${name} - ${error.message}`);
  }
}

console.log('\n=== FLOWSAFE DATA STRUCTURES UNIT TESTS ===\n');

// ---------------------------------------------------------------------------
// 1. Stack (LIFO)
// ---------------------------------------------------------------------------
test('Stack: empty state, push, peek, pop, LIFO order, clear', () => {
  const stack = new Stack();
  assert.equal(stack.isEmpty(), true);
  assert.equal(stack.size(), 0);
  assert.equal(stack.peek(), undefined);
  assert.equal(stack.pop(), undefined);

  stack.push('A').push('B').push('C');
  assert.equal(stack.isEmpty(), false);
  assert.equal(stack.size(), 3);
  assert.equal(stack.peek(), 'C');
  assert.deepEqual(stack.toArray(), ['A', 'B', 'C']);

  assert.equal(stack.pop(), 'C');
  assert.equal(stack.pop(), 'B');
  assert.equal(stack.peek(), 'A');
  assert.equal(stack.size(), 1);

  stack.clear();
  assert.equal(stack.isEmpty(), true);
  assert.equal(stack.size(), 0);
  assert.equal(stack.pop(), undefined);
});

// ---------------------------------------------------------------------------
// 2. Queue (FIFO)
// ---------------------------------------------------------------------------
test('Queue: empty state, enqueue, dequeue, peek, FIFO order, clear', () => {
  const queue = new Queue();
  assert.equal(queue.isEmpty(), true);
  assert.equal(queue.size(), 0);
  assert.equal(queue.peek(), undefined);
  assert.equal(queue.dequeue(), undefined);

  queue.enqueue(1).enqueue(2).enqueue(3);
  assert.equal(queue.isEmpty(), false);
  assert.equal(queue.size(), 3);
  assert.equal(queue.peek(), 1);
  assert.deepEqual(queue.toArray(), [1, 2, 3]);

  assert.equal(queue.dequeue(), 1);
  assert.equal(queue.dequeue(), 2);
  assert.equal(queue.peek(), 3);

  queue.enqueue(4);
  assert.deepEqual(queue.toArray(), [3, 4]);
  assert.equal(queue.dequeue(), 3);
  assert.equal(queue.dequeue(), 4);
  assert.equal(queue.dequeue(), undefined);
  assert.equal(queue.isEmpty(), true);

  queue.enqueue(10);
  queue.clear();
  assert.equal(queue.size(), 0);
  assert.equal(queue.peek(), undefined);
});

// ---------------------------------------------------------------------------
// 3. LinkedList (Doubly Linked List)
// ---------------------------------------------------------------------------
test('LinkedList: append, prepend, insertAt, getAt, find, reverse', () => {
  const list = new LinkedList();
  assert.equal(list.isEmpty(), true);
  assert.equal(list.getAt(0), undefined);
  assert.equal(list.removeFirst(), undefined);
  assert.equal(list.removeLast(), undefined);

  list.append('S02').append('S04');
  list.prepend('S01');
  list.insertAt(2, 'S03');

  assert.equal(list.size(), 4);
  assert.deepEqual(list.toArray(), ['S01', 'S02', 'S03', 'S04']);
  assert.deepEqual(list.toArrayReverse(), ['S04', 'S03', 'S02', 'S01']);
  assert.equal(list.getAt(0), 'S01');
  assert.equal(list.getAt(2), 'S03');
  assert.equal(list.getAt(3), 'S04');
  assert.equal(list.getAt(-1), undefined);
  assert.equal(list.getAt(99), undefined);
  assert.equal(list.find((v) => v === 'S03'), 'S03');
  assert.equal(list.find((v) => v === 'S99'), undefined);

  assert.throws(() => list.insertAt(10, 'X'), RangeError);
});

test('LinkedList: removeFirst, removeLast, removeBy, clear', () => {
  const list = new LinkedList();
  list.append(10).append(20).append(30).append(40);

  assert.equal(list.removeFirst(), 10);
  assert.equal(list.removeLast(), 40);
  assert.deepEqual(list.toArray(), [20, 30]);

  assert.equal(list.removeBy((v) => v === 20), 20);
  assert.equal(list.removeBy((v) => v === 999), undefined);
  assert.deepEqual(list.toArray(), [30]);
  assert.equal(list.head.value, 30);
  assert.equal(list.tail.value, 30);

  list.clear();
  assert.equal(list.isEmpty(), true);
  assert.equal(list.head, null);
  assert.equal(list.tail, null);
});

// ---------------------------------------------------------------------------
// 4. Tree (N-ary Tree)
// ---------------------------------------------------------------------------
test('Tree: hierarchy build, find, traversals (Pre, Post, BFS), height, path, remove', () => {
  const tree = new Tree('REGION', 'Desa Tirtamulya');
  tree.addChild('REGION', 'Z01', 'Zona Hulu');
  tree.addChild('REGION', 'Z02', 'Zona Hilir');
  tree.addChild('Z01', 'K01', 'Sumber Rejo');
  tree.addChild('Z01', 'K02', 'Bantaran');
  tree.addChild('K02', 'SR02', 'Sirene Bantaran');

  assert.equal(tree.size(), 6);
  assert.equal(tree.getHeight(), 3);
  assert.equal(tree.find('K02')?.value, 'Bantaran');
  assert.equal(tree.find('MISSING'), null);

  assert.deepEqual(tree.getPathTo('SR02'), ['REGION', 'Z01', 'K02', 'SR02']);
  assert.equal(tree.getPathTo('MISSING'), null);

  const preIds = tree.traversePreOrder().map((n) => n.id);
  assert.deepEqual(preIds, ['REGION', 'Z01', 'K01', 'K02', 'SR02', 'Z02']);

  const postIds = tree.traversePostOrder().map((n) => n.id);
  assert.deepEqual(postIds, ['K01', 'SR02', 'K02', 'Z01', 'Z02', 'REGION']);

  const bfsIds = tree.traverseBFS().map((n) => n.id);
  assert.deepEqual(bfsIds, ['REGION', 'Z01', 'Z02', 'K01', 'K02', 'SR02']);

  assert.throws(() => tree.addChild('NOPE', 'X', 'x'));
  assert.throws(() => tree.addChild('REGION', 'Z01', 'dup'));

  assert.equal(tree.remove('K02'), true);
  assert.equal(tree.find('SR02'), null);
  assert.equal(tree.size(), 4);
  assert.equal(tree.remove('MISSING'), false);
  assert.equal(tree.remove('REGION'), true);
  assert.equal(tree.getHeight(), -1);
});

// ---------------------------------------------------------------------------
// 5. Graph (Adjacency List, BFS, DFS, Dijkstra)
// ---------------------------------------------------------------------------
test('Graph: vertices, edges, BFS, DFS, connectivity, removal', () => {
  const graph = new Graph();
  graph
    .addVertex('N01', { name: 'Start' })
    .addEdge('N01', 'N02', 10)
    .addEdge('N01', 'N03', 15)
    .addEdge('N02', 'N04', 12)
    .addEdge('N03', 'N04', 5);

  assert.equal(graph.hasVertex('N01'), true);
  assert.equal(graph.hasEdge('N01', 'N02'), true);
  assert.equal(graph.hasEdge('N02', 'N01'), true);
  assert.equal(graph.isConnected(), true);

  assert.deepEqual(graph.bfs('N01'), ['N01', 'N02', 'N03', 'N04']);
  assert.deepEqual(graph.dfs('N01'), ['N01', 'N02', 'N04', 'N03']);

  graph.addVertex('ISOLATED');
  assert.equal(graph.isConnected(), false);
  assert.equal(graph.removeVertex('ISOLATED'), true);
  assert.equal(graph.isConnected(), true);

  graph.removeEdge('N01', 'N02');
  assert.equal(graph.hasEdge('N01', 'N02'), false);
  assert.equal(graph.hasEdge('N02', 'N01'), false);
});

test('Graph: Dijkstra shortest path, blocked edge fallback, and unreachable', () => {
  const graph = new Graph();
  graph
    .addEdge('A', 'B', 5, { meta: { id: 'E1', bridge: true } })
    .addEdge('B', 'D', 5, { meta: { id: 'E2' } })
    .addEdge('A', 'C', 8, { meta: { id: 'E3' } })
    .addEdge('C', 'D', 8, { meta: { id: 'E4' } });

  const same = graph.dijkstra('A', 'A');
  assert.deepEqual(same, { path: ['A'], distance: 0 });

  const normal = graph.dijkstra('A', 'D');
  assert.deepEqual(normal, { path: ['A', 'B', 'D'], distance: 10 });

  const detour = graph.dijkstra('A', 'D', {
    edgeWeight: (edge) => (edge.meta?.bridge ? Infinity : edge.weight),
  });
  assert.deepEqual(detour, { path: ['A', 'C', 'D'], distance: 16 });

  const blocked = graph.dijkstra('A', 'D', {
    edgeWeight: () => Infinity,
  });
  assert.equal(blocked, null);
});

// ---------------------------------------------------------------------------
// 6. Recursive Traversal utilities
// ---------------------------------------------------------------------------
test('RecursiveTraversal: tree pre/post/find/leaves, graph DFS/allPaths, linked list', () => {
  const tree = new Tree('R', 'Root');
  tree.addChild('R', 'A', 'A');
  tree.addChild('R', 'B', 'B');
  tree.addChild('A', 'A1', 'A1');

  const pre = [];
  traverseTreePreOrder(tree.root, (node, depth) => pre.push(`${node.id}@${depth}`));
  assert.deepEqual(pre, ['R@0', 'A@1', 'A1@2', 'B@1']);

  const post = [];
  traverseTreePostOrder(tree.root, (node) => post.push(node.id));
  assert.deepEqual(post, ['A1', 'A', 'B', 'R']);

  assert.equal(findInTreeRecursive(tree.root, (n) => n.id === 'A1')?.value, 'A1');
  assert.deepEqual(
    collectTreeLeaves(tree.root).map((n) => n.id),
    ['A1', 'B']
  );

  const graph = new Graph();
  graph
    .addEdge('S', 'M1', 1, { meta: { safe: true } })
    .addEdge('M1', 'T', 1, { meta: { safe: true } })
    .addEdge('S', 'M2', 1, { meta: { safe: false } })
    .addEdge('M2', 'T', 1, { meta: { safe: true } });

  const dfsOrder = [];
  dfsGraphRecursive(graph, 'S', (id) => dfsOrder.push(id));
  assert.deepEqual(dfsOrder, ['S', 'M1', 'T', 'M2']);

  const allPaths = findAllPathsRecursive(graph, 'S', 'T');
  assert.equal(allPaths.length, 2);

  const safePaths = findAllPathsRecursive(graph, 'S', 'T', {
    edgeFilter: (edge) => edge.meta?.safe !== false,
  });
  assert.deepEqual(safePaths, [['S', 'M1', 'T']]);

  const list = new LinkedList();
  list.append('S01').append('S02').append('S03');
  const visitedList = [];
  traverseLinkedListRecursive(list.head, (val, idx) => visitedList.push(`${idx}:${val}`));
  assert.deepEqual(visitedList, ['0:S01', '1:S02', '2:S03']);
});

console.log(`\nHASIL: ${pass} lulus, ${fail} gagal\n`);
process.exit(fail ? 1 : 0);
