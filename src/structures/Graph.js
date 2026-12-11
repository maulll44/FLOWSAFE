import { Queue } from './Queue.js';
import { Stack } from './Stack.js';

/**
 * Weighted Graph implemented manually using adjacency lists.
 *
 * Complexities (V = vertices, E = edges):
 * - addVertex:    O(1) time, O(1) space
 * - addEdge:      O(1) time, O(1) space
 * - removeEdge:   O(deg(u) + deg(v)) time, O(1) space
 * - removeVertex: O(V + E) time, O(1) space
 * - getNeighbors: O(deg(v)) time, O(deg(v)) space
 * - bfs:          O(V + E) time, O(V) space
 * - dfs:          O(V + E) time, O(V) space
 * - dijkstra:     O(V^2 + E) time (linear min-distance scan), O(V) space
 * - isConnected:  O(V + E) time, O(V) space
 */
export class Graph {
  #vertices = new Map();
  #adjacency = new Map();

  /**
   * Add a vertex with optional metadata.
   * Time: O(1) | Space: O(1)
   */
  addVertex(id, data = null) {
    if (!this.#vertices.has(id)) {
      this.#adjacency.set(id, []);
    }
    this.#vertices.set(id, data);
    return this;
  }

  /**
   * Check whether a vertex exists.
   * Time: O(1) | Space: O(1)
   */
  hasVertex(id) {
    return this.#vertices.has(id);
  }

  /**
   * Get metadata associated with a vertex.
   * Time: O(1) | Space: O(1)
   */
  getVertex(id) {
    return this.#vertices.get(id);
  }

  /**
   * Add an edge between from and to. Automatically registers missing vertices.
   * Time: O(1) | Space: O(1)
   */
  addEdge(from, to, weight = 1, { directed = false, meta = null } = {}) {
    if (!this.hasVertex(from)) this.addVertex(from);
    if (!this.hasVertex(to)) this.addVertex(to);

    this.#adjacency.get(from).push({ to, weight, meta });

    if (!directed && from !== to) {
      this.#adjacency.get(to).push({ to: from, weight, meta });
    }

    return this;
  }

  /**
   * Check whether an edge exists from -> to.
   * Time: O(deg(from)) | Space: O(1)
   */
  hasEdge(from, to) {
    const list = this.#adjacency.get(from);
    if (!list) return false;
    return list.some((edge) => edge.to === to);
  }

  /**
   * Remove edge(s) between from and to.
   * Time: O(deg(from) + deg(to)) | Space: O(1)
   */
  removeEdge(from, to, { directed = false } = {}) {
    if (this.#adjacency.has(from)) {
      this.#adjacency.set(
        from,
        this.#adjacency.get(from).filter((edge) => edge.to !== to)
      );
    }

    if (!directed && this.#adjacency.has(to)) {
      this.#adjacency.set(
        to,
        this.#adjacency.get(to).filter((edge) => edge.to !== from)
      );
    }

    return this;
  }

  /**
   * Remove a vertex and all incident edges.
   * Time: O(V + E) | Space: O(1)
   */
  removeVertex(id) {
    if (!this.#vertices.has(id)) return false;

    this.#vertices.delete(id);
    this.#adjacency.delete(id);

    for (const [vertexId, edges] of this.#adjacency.entries()) {
      this.#adjacency.set(
        vertexId,
        edges.filter((edge) => edge.to !== id)
      );
    }

    return true;
  }

  /**
   * Return a shallow copy of outgoing edges from vertex id.
   * Time: O(deg(id)) | Space: O(deg(id))
   */
  getNeighbors(id) {
    return [...(this.#adjacency.get(id) ?? [])];
  }

  /**
   * Return all vertex IDs.
   * Time: O(V) | Space: O(V)
   */
  getVertices() {
    return [...this.#vertices.keys()];
  }

  /**
   * Breadth-First Search starting at startId using manual Queue.
   * Time: O(V + E) | Space: O(V)
   */
  bfs(startId, visitor = null) {
    if (!this.hasVertex(startId)) return [];

    const visited = new Set([startId]);
    const queue = new Queue();
    const order = [];

    queue.enqueue(startId);

    while (!queue.isEmpty()) {
      const current = queue.dequeue();
      order.push(current);
      visitor?.(current, this.getVertex(current));

      for (const edge of this.getNeighbors(current)) {
        if (!visited.has(edge.to)) {
          visited.add(edge.to);
          queue.enqueue(edge.to);
        }
      }
    }

    return order;
  }

  /**
   * Iterative Depth-First Search starting at startId using manual Stack.
   * Time: O(V + E) | Space: O(V)
   */
  dfs(startId, visitor = null) {
    if (!this.hasVertex(startId)) return [];

    const visited = new Set();
    const stack = new Stack();
    const order = [];

    stack.push(startId);

    while (!stack.isEmpty()) {
      const current = stack.pop();
      if (visited.has(current)) continue;

      visited.add(current);
      order.push(current);
      visitor?.(current, this.getVertex(current));

      const neighbors = this.getNeighbors(current);
      for (let i = neighbors.length - 1; i >= 0; i -= 1) {
        const nextId = neighbors[i].to;
        if (!visited.has(nextId)) {
          stack.push(nextId);
        }
      }
    }

    return order;
  }

  /**
   * Dijkstra's shortest path algorithm with optional edge weight/filter override.
   * Uses linear scan over unvisited vertices: O(V^2 + E) time, O(V) space.
   */
  dijkstra(startId, endId, { edgeWeight = null } = {}) {
    if (!this.hasVertex(startId) || !this.hasVertex(endId)) {
      return null;
    }

    if (startId === endId) {
      return { path: [startId], distance: 0 };
    }

    const distances = new Map();
    const previous = new Map();
    const visited = new Set();

    for (const id of this.#vertices.keys()) {
      distances.set(id, Infinity);
    }
    distances.set(startId, 0);

    const total = this.#vertices.size;

    while (visited.size < total) {
      let currentId = null;
      let bestDistance = Infinity;

      for (const [id, dist] of distances.entries()) {
        if (!visited.has(id) && dist < bestDistance) {
          currentId = id;
          bestDistance = dist;
        }
      }

      if (currentId === null || bestDistance === Infinity) break;
      if (currentId === endId) break;

      visited.add(currentId);

      for (const edge of this.getNeighbors(currentId)) {
        if (visited.has(edge.to)) continue;

        const cost = edgeWeight ? edgeWeight(edge, currentId) : edge.weight;
        if (cost === Infinity || cost === null || cost < 0) continue;

        const candidate = bestDistance + cost;
        if (candidate < distances.get(edge.to)) {
          distances.set(edge.to, candidate);
          previous.set(edge.to, currentId);
        }
      }
    }

    if (!previous.has(endId)) return null;

    const path = [];
    let current = endId;
    while (current !== undefined) {
      path.push(current);
      if (current === startId) break;
      current = previous.get(current);
    }

    path.reverse();
    if (path[0] !== startId) return null;

    return {
      path,
      distance: distances.get(endId),
    };
  }

  /**
   * Check whether all vertices are reachable from the first vertex.
   * Time: O(V + E) | Space: O(V)
   */
  isConnected() {
    const vertices = this.getVertices();
    if (vertices.length <= 1) return true;
    return this.bfs(vertices[0]).length === vertices.length;
  }
}
