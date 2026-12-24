// Historia H3.4 · Tabla hash propia con manejo de colisiones por encadenamiento
// y redimensionamiento automático (rehash) al superar el factor de carga 0.75.
// No utiliza `Map` ni objetos como diccionario por dentro.

type HashEntry<V> = [string, V];

const INITIAL_CAPACITY = 64;
const MAX_LOAD_FACTOR = 0.75;

function createBuckets<V>(capacity: number): Array<Array<HashEntry<V>>> {
  return Array.from({ length: capacity }, () => []);
}

export class HashTable<V> {
  #buckets: Array<Array<HashEntry<V>>> = createBuckets<V>(INITIAL_CAPACITY);
  #size = 0;

  /** Convierte una clave de texto en un índice de cubeta válido (hash DJB2). */
  #hash(key: string, capacity: number): number {
    let hash = 5381;
    for (let i = 0; i < key.length; i++) {
      hash = ((hash << 5) + hash + key.charCodeAt(i)) >>> 0;
    }
    return hash % capacity;
  }

  /** Duplica el número de cubetas y reubica todos los pares al crecer. */
  #rehash(): void {
    const oldBuckets = this.#buckets;
    const nextCapacity = oldBuckets.length * 2;
    const nextBuckets = createBuckets<V>(nextCapacity);

    for (const bucket of oldBuckets) {
      for (const entry of bucket) {
        const index = this.#hash(entry[0], nextCapacity);
        nextBuckets[index]!.push(entry);
      }
    }

    this.#buckets = nextBuckets;
  }

  /** Inserta o actualiza el valor asociado a una clave. O(1) amortizado. */
  set(key: string, value: V): void {
    const index = this.#hash(key, this.#buckets.length);
    const bucket = this.#buckets[index]!;

    for (const entry of bucket) {
      if (entry[0] === key) {
        entry[1] = value;
        return;
      }
    }

    bucket.push([key, value]);
    this.#size++;

    if (this.#size / this.#buckets.length > MAX_LOAD_FACTOR) {
      this.#rehash();
    }
  }

  /** Recupera el valor asociado a una clave, o undefined si no existe. O(1) promedio. */
  get(key: string): V | undefined {
    const bucket = this.#buckets[this.#hash(key, this.#buckets.length)]!;
    for (const entry of bucket) {
      if (entry[0] === key) return entry[1];
    }
    return undefined;
  }

  /** Indica si la clave existe en la tabla. O(1) promedio. */
  has(key: string): boolean {
    const bucket = this.#buckets[this.#hash(key, this.#buckets.length)]!;
    for (const entry of bucket) {
      if (entry[0] === key) return true;
    }
    return false;
  }

  /** Elimina una clave si existe y devuelve true; false en caso contrario. O(1) promedio. */
  delete(key: string): boolean {
    const bucket = this.#buckets[this.#hash(key, this.#buckets.length)]!;
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i]![0] === key) {
        bucket.splice(i, 1);
        this.#size--;
        return true;
      }
    }
    return false;
  }

  get size(): number {
    return this.#size;
  }
}
