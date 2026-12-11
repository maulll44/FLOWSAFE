/**
 * Recursive Traversal utilities for Trees, Graphs, and Linked Lists.
 *
 * Complexities:
 * - traverseTreePreOrder:      O(n) time, O(h) space (n = nodes, h = height)
 * - traverseTreePostOrder:     O(n) time, O(h) space
 * - findInTreeRecursive:       O(n) time, O(h) space
 * - collectTreeLeaves:         O(n) time, O(h) space
 * - dfsGraphRecursive:         O(V + E) time, O(V) space
 * - findAllPathsRecursive:     O(V!) worst-case time, O(V) recursion depth
 * - traverseLinkedListRecursive: O(n) time, O(n) call-stack space
 */

/**
 * Pre-order recursive traversal on a TreeNode (root -> children).
 * Time: O(n) | Space: O(h)
 */
export function traverseTreePreOrder(node, visitor, depth = 0) {
  if (!node) return;
  visitor(node, depth);

  const children = Array.isArray(node.children) ? node.children : [];
  for (const child of children) {
    traverseTreePreOrder(child, visitor, depth + 1);
  }
}

/**
 * Post-order recursive traversal on a TreeNode (children -> root).
 * Time: O(n) | Space: O(h)
 */
export function traverseTreePostOrder(node, visitor, depth = 0) {
  if (!node) return;

  const children = Array.isArray(node.children) ? node.children : [];
  for (const child of children) {
    traverseTreePostOrder(child, visitor, depth + 1);
  }

  visitor(node, depth);
}

/**
 * Recursively find the first TreeNode matching predicate.
 * Time: O(n) | Space: O(h)
 */
export function findInTreeRecursive(node, predicate) {
  if (!node) return null;
  if (predicate(node)) return node;

  const children = Array.isArray(node.children) ? node.children : [];
  for (const child of children) {
    const found = findInTreeRecursive(child, predicate);
    if (found) return found;
  }

  return null;
}

/**
 * Recursively collect all leaf nodes (nodes without children).
 * Time: O(n) | Space: O(h) call stack + O(L) output
 */
export function collectTreeLeaves(node, leaves = []) {
  if (!node) return leaves;

  const children = Array.isArray(node.children) ? node.children : [];
  if (children.length === 0) {
    leaves.push(node);
    return leaves;
  }

  for (const child of children) {
    collectTreeLeaves(child, leaves);
  }

  return leaves;
}

/**
 * Recursive Depth-First Search on a Graph instance.
 * Time: O(V + E) | Space: O(V)
 */
export function dfsGraphRecursive(graph, startId, visitor, visited = new Set()) {
  if (!graph.hasVertex(startId) || visited.has(startId)) {
    return visited;
  }

  visited.add(startId);
  visitor?.(startId, graph.getVertex(startId));

  for (const edge of graph.getNeighbors(startId)) {
    if (!visited.has(edge.to)) {
      dfsGraphRecursive(graph, edge.to, visitor, visited);
    }
  }

  return visited;
}

/**
 * Recursively find all simple paths from startId to endId in a Graph.
 * Optional edgeFilter(edge) can exclude blocked edges.
 * Time: O(V!) worst-case | Space: O(V) recursion depth
 */
export function findAllPathsRecursive(
  graph,
  startId,
  endId,
  { edgeFilter = null, maxDepth = Infinity } = {}
) {
  if (!graph.hasVertex(startId) || !graph.hasVertex(endId)) {
    return [];
  }

  const results = [];
  const visited = new Set([startId]);
  const currentPath = [startId];

  function backtrack(currentId) {
    if (currentId === endId) {
      results.push([...currentPath]);
      return;
    }

    if (currentPath.length - 1 >= maxDepth) return;

    for (const edge of graph.getNeighbors(currentId)) {
      if (edgeFilter && !edgeFilter(edge)) continue;
      if (visited.has(edge.to)) continue;

      visited.add(edge.to);
      currentPath.push(edge.to);
      backtrack(edge.to);
      currentPath.pop();
      visited.delete(edge.to);
    }
  }

  backtrack(startId);
  return results;
}

/**
 * Recursively traverse a LinkedList starting from a ListNode.
 * Time: O(n) | Space: O(n)
 */
export function traverseLinkedListRecursive(node, visitor, index = 0) {
  if (!node) return;
  visitor(node.value, index);
  traverseLinkedListRecursive(node.next, visitor, index + 1);
}
