/**
 * Stack (LIFO — Last-In, First-Out) implemented manually.
 *
 * Complexities (n = number of elements):
 * - push:    O(1) amortized time, O(1) space
 * - pop:     O(1) time, O(1) space
 * - peek:    O(1) time, O(1) space
 * - isEmpty: O(1) time, O(1) space
 * - size:    O(1) time, O(1) space
 * - clear:   O(1) time, O(1) space
 * - toArray: O(n) time, O(n) space
 */
export class Stack {
  #items = [];

  /**
   * Push a value onto the top of the stack.
   * Time: O(1) amortized | Space: O(1)
   */
  push(value) {
    this.#items.push(value);
    return this;
  }

  /**
   * Remove and return the top element, or undefined if empty.
   * Time: O(1) | Space: O(1)
   */
  pop() {
    if (this.#items.length === 0) return undefined;
    return this.#items.pop();
  }

  /**
   * Return the top element without removing it, or undefined if empty.
   * Time: O(1) | Space: O(1)
   */
  peek() {
    if (this.#items.length === 0) return undefined;
    return this.#items[this.#items.length - 1];
  }

  /**
   * Check whether the stack is empty.
   * Time: O(1) | Space: O(1)
   */
  isEmpty() {
    return this.#items.length === 0;
  }

  /**
   * Return the number of elements in the stack.
   * Time: O(1) | Space: O(1)
   */
  size() {
    return this.#items.length;
  }

  /**
   * Remove all elements from the stack.
   * Time: O(1) | Space: O(1)
   */
  clear() {
    this.#items = [];
  }

  /**
   * Return a shallow copy of elements from bottom to top.
   * Time: O(n) | Space: O(n)
   */
  toArray() {
    return [...this.#items];
  }
}
