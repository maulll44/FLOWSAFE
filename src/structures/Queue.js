/**
 * Queue (FIFO — First-In, First-Out) implemented manually using linked nodes
 * so both enqueue and dequeue run in strict O(1) time.
 *
 * Complexities (n = number of elements):
 * - enqueue: O(1) time, O(1) space
 * - dequeue: O(1) time, O(1) space
 * - peek:    O(1) time, O(1) space
 * - isEmpty: O(1) time, O(1) space
 * - size:    O(1) time, O(1) space
 * - clear:   O(1) time, O(1) space
 * - toArray: O(n) time, O(n) space
 */
class QueueNode {
  constructor(value) {
    this.value = value;
    this.next = null;
  }
}

export class Queue {
  #head = null;
  #tail = null;
  #count = 0;

  /**
   * Add a value to the back of the queue.
   * Time: O(1) | Space: O(1)
   */
  enqueue(value) {
    const node = new QueueNode(value);

    if (this.#tail === null) {
      this.#head = node;
      this.#tail = node;
    } else {
      this.#tail.next = node;
      this.#tail = node;
    }

    this.#count += 1;
    return this;
  }

  /**
   * Remove and return the front element, or undefined if empty.
   * Time: O(1) | Space: O(1)
   */
  dequeue() {
    if (this.#head === null) return undefined;

    const value = this.#head.value;
    this.#head = this.#head.next;

    if (this.#head === null) {
      this.#tail = null;
    }

    this.#count -= 1;
    return value;
  }

  /**
   * Return the front element without removing it, or undefined if empty.
   * Time: O(1) | Space: O(1)
   */
  peek() {
    return this.#head ? this.#head.value : undefined;
  }

  /**
   * Check whether the queue is empty.
   * Time: O(1) | Space: O(1)
   */
  isEmpty() {
    return this.#count === 0;
  }

  /**
   * Return the number of elements in the queue.
   * Time: O(1) | Space: O(1)
   */
  size() {
    return this.#count;
  }

  /**
   * Remove all elements from the queue.
   * Time: O(1) | Space: O(1)
   */
  clear() {
    this.#head = null;
    this.#tail = null;
    this.#count = 0;
  }

  /**
   * Return a shallow array of elements from front to back.
   * Time: O(n) | Space: O(n)
   */
  toArray() {
    const result = [];
    let current = this.#head;

    while (current !== null) {
      result.push(current.value);
      current = current.next;
    }

    return result;
  }
}
