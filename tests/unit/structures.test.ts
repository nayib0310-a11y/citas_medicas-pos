// Pruebas unitarias de tus estructuras de datos (épica E3 · Sprint 3).
// Reemplazan los `it.todo` por pruebas reales. Cuando completes a mano
// `linked-list.ts`, `queue.ts` y `hash-table.ts`, todas pasarán en verde.
import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.ts';
import { Queue } from '../../src/shared/structures/queue.ts';
import { HashTable } from '../../src/shared/structures/hash-table.ts';

describe('DoublyLinkedList (H3.1)', () => {
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<string>();
    expect(list.size).toBe(0);
    list.append('Dra. Camila Rojas');
    list.append('Dr. Andrés Salazar');
    list.prepend('Dra. Sofía Méndez');
    expect(list.size).toBe(3);
    expect(list.toArray()).toEqual(['Dra. Sofía Méndez', 'Dra. Camila Rojas', 'Dr. Andrés Salazar']);
  });

  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<number>();
    list.append(10);
    list.append(20);
    list.append(30);
    list.append(40);

    expect(list.removeAt(-1)).toBeUndefined();
    expect(list.removeAt(99)).toBeUndefined();
    expect(list.removeAt(1)).toBe(20);
    expect(list.toArray()).toEqual([10, 30, 40]);
    expect(list.removeAt(0)).toBe(10);
    expect(list.removeAt(1)).toBe(40);
    expect(list.toArray()).toEqual([30]);
    expect(list.removeAt(0)).toBe(30);
    expect(list.size).toBe(0);
    expect(list.toArray()).toEqual([]);
  });

  it('toArray recorre de inicio a fin', () => {
    const list = new DoublyLinkedList<string>();
    expect(list.toArray()).toEqual([]);
    list.prepend('turno-2');
    list.prepend('turno-1');
    list.append('turno-3');
    expect(list.toArray()).toEqual(['turno-1', 'turno-2', 'turno-3']);
  });
});

describe('Queue (H3.3)', () => {
  it('dequeue devuelve en el mismo orden en que entraron (FIFO)', () => {
    const queue = new Queue<string>();
    expect(queue.size).toBe(0);
    expect(queue.peek()).toBeUndefined();
    expect(queue.dequeue()).toBeUndefined();

    queue.enqueue('Paciente 1');
    queue.enqueue('Paciente 2');
    queue.enqueue('Paciente 3');

    expect(queue.size).toBe(3);
    expect(queue.peek()).toBe('Paciente 1');
    expect(queue.dequeue()).toBe('Paciente 1');
    expect(queue.dequeue()).toBe('Paciente 2');
    expect(queue.peek()).toBe('Paciente 3');
    expect(queue.dequeue()).toBe('Paciente 3');
    expect(queue.size).toBe(0);
    expect(queue.dequeue()).toBeUndefined();
  });

  it('dequeue es O(1) con 100.000 elementos', () => {
    const queue = new Queue<number>();
    const total = 100_000;
    const start = performance.now();
    for (let i = 0; i < total; i++) queue.enqueue(i);
    expect(queue.size).toBe(total);
    for (let i = 0; i < total; i++) {
      expect(queue.dequeue()).toBe(i);
    }
    const elapsedMs = performance.now() - start;
    expect(queue.size).toBe(0);
    // Una implementación con Array.shift() tardaría varios segundos; con nodos O(1) toma milisegundos.
    expect(elapsedMs).toBeLessThan(1500);
  });
});

describe('HashTable (H3.4)', () => {
  it('set y get guardan y recuperan por clave', () => {
    const table = new HashTable<string>();
    expect(table.size).toBe(0);
    expect(table.get('MP-1001')).toBeUndefined();
    expect(table.has('MP-1001')).toBe(false);

    table.set('MP-1001', 'Dra. Camila Rojas');
    table.set('MP-1002', 'Dr. Andrés Salazar');
    expect(table.size).toBe(2);
    expect(table.has('MP-1001')).toBe(true);
    expect(table.get('MP-1001')).toBe('Dra. Camila Rojas');

    // Sobrescribir clave existente actualiza el valor sin duplicar size.
    table.set('MP-1001', 'Dra. Camila Rojas (Cardiología)');
    expect(table.size).toBe(2);
    expect(table.get('MP-1001')).toBe('Dra. Camila Rojas (Cardiología)');

    expect(table.delete('MP-1001')).toBe(true);
    expect(table.delete('MP-1001')).toBe(false);
    expect(table.has('MP-1001')).toBe(false);
    expect(table.size).toBe(1);
  });

  it('resuelve colisiones sin perder datos', () => {
    const table = new HashTable<number>();
    const keys = ['ab', 'ba', 'ac', 'ca', 'ad', 'da', 'MP-1', 'MP-2', 'MP-12', 'MP-21', 'aa', 'bb'];
    keys.forEach((key, idx) => table.set(key, idx));
    expect(table.size).toBe(keys.length);
    keys.forEach((key, idx) => {
      expect(table.get(key)).toBe(idx);
    });
  });

  it('crece (rehash) al superar el factor de carga', () => {
    const table = new HashTable<string>();
    for (let i = 0; i < 300; i++) {
      table.set(`CITA-${i}`, `Paciente ${i}`);
    }
    expect(table.size).toBe(300);
    for (let i = 0; i < 300; i++) {
      expect(table.get(`CITA-${i}`)).toBe(`Paciente ${i}`);
    }
  });

  it('busca en tiempo constante promedio con 10.000 claves', () => {
    const table = new HashTable<number>();
    const total = 10_000;
    for (let i = 0; i < total; i++) {
      table.set(`MP-${i}`, i);
    }
    expect(table.size).toBe(total);

    const start = performance.now();
    for (let i = 0; i < total; i++) {
      expect(table.get(`MP-${i}`)).toBe(i);
    }
    const elapsedMs = performance.now() - start;
    expect(table.get('NO-EXISTE')).toBeUndefined();
    expect(elapsedMs).toBeLessThan(1000);
  });
});
