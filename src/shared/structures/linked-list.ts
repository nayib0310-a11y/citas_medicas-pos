// Historia H3.1 · Lista doblemente enlazada (DoublyLinkedList).
// Cada nodo conoce a su anterior (`prev`) y a su siguiente (`next`), con punteros
// `head` y `tail` para insertar en O(1) en ambos extremos y eliminar reconectando vecinos.

type ListNode<T> = {
  value: T;
  prev: ListNode<T> | null;
  next: ListNode<T> | null;
};

export class DoublyLinkedList<T> {
  #head: ListNode<T> | null = null;
  #tail: ListNode<T> | null = null;
  #size = 0;

  /** Agrega un elemento al final de la lista. O(1). */
  append(value: T): void {
    const node: ListNode<T> = { value, prev: this.#tail, next: null };
    if (this.#tail === null) {
      this.#head = node;
      this.#tail = node;
    } else {
      this.#tail.next = node;
      this.#tail = node;
    }
    this.#size++;
  }

  /** Agrega un elemento al inicio de la lista. O(1). */
  prepend(value: T): void {
    const node: ListNode<T> = { value, prev: null, next: this.#head };
    if (this.#head === null) {
      this.#head = node;
      this.#tail = node;
    } else {
      this.#head.prev = node;
      this.#head = node;
    }
    this.#size++;
  }

  /** Elimina el nodo en la posición indicada y reconecta a sus vecinos. */
  removeAt(index: number): T | undefined {
    if (index < 0 || index >= this.#size) return undefined;

    let current: ListNode<T> | null;
    if (index < this.#size / 2) {
      current = this.#head;
      for (let i = 0; i < index; i++) {
        current = current!.next;
      }
    } else {
      current = this.#tail;
      for (let i = this.#size - 1; i > index; i--) {
        current = current!.prev;
      }
    }

    if (current === null) return undefined;

    if (current.prev !== null) {
      current.prev.next = current.next;
    } else {
      this.#head = current.next;
    }

    if (current.next !== null) {
      current.next.prev = current.prev;
    } else {
      this.#tail = current.prev;
    }

    const { value } = current;
    current.prev = null;
    current.next = null;
    this.#size--;
    return value;
  }

  get size(): number {
    return this.#size;
  }

  /** Recorre la lista de inicio a fin y devuelve sus valores en un arreglo. O(n). */
  toArray(): T[] {
    const result: T[] = [];
    let current = this.#head;
    while (current !== null) {
      result.push(current.value);
      current = current.next;
    }
    return result;
  }
}
