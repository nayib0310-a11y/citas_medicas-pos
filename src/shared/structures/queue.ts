// Historia H3.3 · Cola FIFO (First-In, First-Out) con nodos enlazados.
// Mantiene punteros `#head` (frente) y `#tail` (final) para que tanto `enqueue`
// como `dequeue` se ejecuten en tiempo constante O(1), sin usar `Array.shift()`.

type QueueNode<T> = {
  value: T;
  next: QueueNode<T> | null;
};

export class Queue<T> {
  #head: QueueNode<T> | null = null;
  #tail: QueueNode<T> | null = null;
  #size = 0;

  /** Agrega un elemento al final de la cola. O(1). */
  enqueue(value: T): void {
    const node: QueueNode<T> = { value, next: null };
    if (this.#tail === null) {
      this.#head = node;
      this.#tail = node;
    } else {
      this.#tail.next = node;
      this.#tail = node;
    }
    this.#size++;
  }

  /** Quita y devuelve el primer elemento de la cola, o undefined si está vacía. O(1). */
  dequeue(): T | undefined {
    if (this.#head === null) return undefined;
    const { value, next } = this.#head;
    this.#head = next;
    if (this.#head === null) {
      this.#tail = null;
    }
    this.#size--;
    return value;
  }

  /** Observa el primer elemento de la cola sin quitarlo. O(1). */
  peek(): T | undefined {
    return this.#head?.value;
  }

  get size(): number {
    return this.#size;
  }
}
