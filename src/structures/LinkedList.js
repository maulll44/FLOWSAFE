/**
 * Doubly Linked List implemented manually with head and tail pointers.
 *
 * Complexities (n = number of nodes):
 * - append:         O(1) time, O(1) space
 * - prepend:        O(1) time, O(1) space
 * - removeFirst:    O(1) time, O(1) space
 * - removeLast:     O(1) time, O(1) space
 * - insertAt:       O(n) time, O(1) space
 * - getAt:          O(n) time, O(1) space
 * - find:           O(n) time, O(1) space
 * - removeBy:       O(n) time, O(1) space
 * - size / isEmpty: O(1) time, O(1) space
 * - toArray:        O(n) time, O(n) space
 * - toArrayReverse: O(n) time, O(n) space
 */
export class ListNode {
  constructor(value) {
    this.value = value;
    this.prev = null;
    this.next = null;
  }
}

export class LinkedList {
  #head = null;
  #tail = null;
  #count = 0;

  get head() {
    return this.#head;
  }

  get tail() {
    return this.#tail;
  }

  /**
   * Append a value at the end of the list.
   * Time: O(1) | Space: O(1)
   */
  append(value) {
    const node = new ListNode(value);

    if (this.#tail === null) {
      this.#head = node;
      this.#tail = node;
    } else {
      node.prev = this.#tail;
      this.#tail.next = node;
      this.#tail = node;
    }

    this.#count += 1;
    return this;
  }

  /**
   * Prepend a value at the beginning of the list.
   * Time: O(1) | Space: O(1)
   */
  prepend(value) {
    const node = new ListNode(value);

    if (this.#head === null) {
      this.#head = node;
      this.#tail = node;
    } else {
      node.next = this.#head;
      this.#head.prev = node;
      this.#head = node;
    }

    this.#count += 1;
    return this;
  }

  /**
   * Insert a value at a specific zero-based index.
   * Time: O(n) | Space: O(1)
   */
  insertAt(index, value) {
    if (!Number.isInteger(index) || index < 0 || index > this.#count) {
      throw new RangeError(`Index ${index} out of bounds [0, ${this.#count}]`);
    }

    if (index === 0) return this.prepend(value);
    if (index === this.#count) return this.append(value);

    const target = this.#nodeAt(index);
    const node = new ListNode(value);

    node.prev = target.prev;
    node.next = target;
    target.prev.next = node;
    target.prev = node;

    this.#count += 1;
    return this;
  }

  /**
   * Remove and return the first element, or undefined if empty.
   * Time: O(1) | Space: O(1)
   */
  removeFirst() {
    if (this.#head === null) return undefined;

    const value = this.#head.value;
    this.#head = this.#head.next;

    if (this.#head === null) {
      this.#tail = null;
    } else {
      this.#head.prev = null;
    }

    this.#count -= 1;
    return value;
  }

  /**
   * Remove and return the last element, or undefined if empty.
   * Time: O(1) | Space: O(1)
   */
  removeLast() {
    if (this.#tail === null) return undefined;

    const value = this.#tail.value;
    this.#tail = this.#tail.prev;

    if (this.#tail === null) {
      this.#head = null;
    } else {
      this.#tail.next = null;
    }

    this.#count -= 1;
    return value;
  }

  /**
   * Remove the first node matching predicate and return its value (or undefined).
   * Time: O(n) | Space: O(1)
   */
  removeBy(predicate) {
    let current = this.#head;

    while (current !== null) {
      if (predicate(current.value)) {
        if (current === this.#head) return this.removeFirst();
        if (current === this.#tail) return this.removeLast();

        current.prev.next = current.next;
        current.next.prev = current.prev;
        this.#count -= 1;
        return current.value;
      }

      current = current.next;
    }

    return undefined;
  }

  /**
   * Find the first value matching predicate, or undefined.
   * Time: O(n) | Space: O(1)
   */
  find(predicate) {
    let current = this.#head;

    while (current !== null) {
      if (predicate(current.value)) return current.value;
      current = current.next;
    }

    return undefined;
  }

  /**
   * Get the value at a zero-based index, or undefined if out of bounds.
   * Time: O(n) | Space: O(1)
   */
  getAt(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.#count) {
      return undefined;
    }

    return this.#nodeAt(index).value;
  }

  #nodeAt(index) {
    if (index < this.#count / 2) {
      let current = this.#head;
      for (let i = 0; i < index; i += 1) {
        current = current.next;
      }
      return current;
    }

    let current = this.#tail;
    for (let i = this.#count - 1; i > index; i -= 1) {
      current = current.prev;
    }
    return current;
  }

  /**
   * Return the number of nodes in the list.
   * Time: O(1) | Space: O(1)
   */
  size() {
    return this.#count;
  }

  /**
   * Check whether the list is empty.
   * Time: O(1) | Space: O(1)
   */
  isEmpty() {
    return this.#count === 0;
  }

  /**
   * Clear all nodes from the list.
   * Time: O(1) | Space: O(1)
   */
  clear() {
    this.#head = null;
    this.#tail = null;
    this.#count = 0;
  }

  /**
   * Convert the list to an array from head to tail.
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

  /**
   * Convert the list to an array from tail to head.
   * Time: O(n) | Space: O(n)
   */
  toArrayReverse() {
    const result = [];
    let current = this.#tail;

    while (current !== null) {
      result.push(current.value);
      current = current.prev;
    }

    return result;
  }
}
