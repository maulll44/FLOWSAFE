import { Queue } from './Queue.js';
import {
  traverseTreePreOrder,
  traverseTreePostOrder,
  findInTreeRecursive,
} from './recursiveTraversal.js';

/**
 * General N-ary Tree implemented manually with TreeNode parent/children links.
 *
 * Complexities (n = total nodes, h = height, w = max width):
 * - setRoot:           O(1) time, O(1) space
 * - find:              O(n) time, O(h) space
 * - addChild:          O(n) time, O(h) space
 * - remove:            O(n) time, O(h) space
 * - traversePreOrder:  O(n) time, O(h) space
 * - traversePostOrder: O(n) time, O(h) space
 * - traverseBFS:       O(n) time, O(w) space
 * - getHeight:         O(n) time, O(h) space
 * - getPathTo:         O(n) time, O(h) space
 * - size:              O(n) time, O(h) space
 */
export class TreeNode {
  constructor(id, value = null, parent = null) {
    this.id = id;
    this.value = value;
    this.parent = parent;
    this.children = [];
  }
}

export class Tree {
  constructor(rootId = null, rootValue = null) {
    this.root = rootId !== null ? new TreeNode(rootId, rootValue) : null;
  }

  /**
   * Set or replace the root node.
   * Time: O(1) | Space: O(1)
   */
  setRoot(id, value = null) {
    this.root = new TreeNode(id, value, null);
    return this.root;
  }

  /**
   * Find a node by id using recursive DFS.
   * Time: O(n) | Space: O(h)
   */
  find(id) {
    return findInTreeRecursive(this.root, (node) => node.id === id);
  }

  /**
   * Add a child node under parentId. Throws if parent is not found or id exists.
   * Time: O(n) | Space: O(h)
   */
  addChild(parentId, id, value = null) {
    const parent = this.find(parentId);
    if (!parent) {
      throw new Error(`Parent node "${parentId}" not found`);
    }

    if (this.find(id)) {
      throw new Error(`Node "${id}" already exists in tree`);
    }

    const child = new TreeNode(id, value, parent);
    parent.children.push(child);
    return child;
  }

  /**
   * Remove a node (and its subtree) by id. Returns true if removed.
   * Time: O(n) | Space: O(h)
   */
  remove(id) {
    if (!this.root) return false;

    if (this.root.id === id) {
      this.root = null;
      return true;
    }

    const target = this.find(id);
    if (!target || !target.parent) return false;

    target.parent.children = target.parent.children.filter(
      (child) => child.id !== id
    );
    target.parent = null;
    return true;
  }

  /**
   * Traverse the tree in pre-order (root before children).
   * Time: O(n) | Space: O(h)
   */
  traversePreOrder(visitor) {
    const visited = [];
    traverseTreePreOrder(this.root, (node, depth) => {
      visited.push(node);
      visitor?.(node, depth);
    });
    return visited;
  }

  /**
   * Traverse the tree in post-order (children before root).
   * Time: O(n) | Space: O(h)
   */
  traversePostOrder(visitor) {
    const visited = [];
    traverseTreePostOrder(this.root, (node, depth) => {
      visited.push(node);
      visitor?.(node, depth);
    });
    return visited;
  }

  /**
   * Traverse the tree level-by-level using manual Queue.
   * Time: O(n) | Space: O(w)
   */
  traverseBFS(visitor) {
    if (!this.root) return [];

    const queue = new Queue();
    const visited = [];
    queue.enqueue({ node: this.root, depth: 0 });

    while (!queue.isEmpty()) {
      const { node, depth } = queue.dequeue();
      visited.push(node);
      visitor?.(node, depth);

      for (const child of node.children) {
        queue.enqueue({ node: child, depth: depth + 1 });
      }
    }

    return visited;
  }

  /**
   * Compute height of the tree (-1 if empty, 0 for single root node).
   * Time: O(n) | Space: O(h)
   */
  getHeight(node = this.root) {
    if (!node) return -1;
    if (node.children.length === 0) return 0;

    let maxChildHeight = 0;
    for (const child of node.children) {
      maxChildHeight = Math.max(maxChildHeight, this.getHeight(child));
    }

    return 1 + maxChildHeight;
  }

  /**
   * Return array of node IDs from root down to target id, or null if not found.
   * Time: O(n) | Space: O(h)
   */
  getPathTo(id) {
    const target = this.find(id);
    if (!target) return null;

    const path = [];
    let current = target;
    while (current !== null) {
      path.push(current.id);
      current = current.parent;
    }

    return path.reverse();
  }

  /**
   * Count total nodes in the tree.
   * Time: O(n) | Space: O(h)
   */
  size() {
    return this.traversePreOrder().length;
  }
}
