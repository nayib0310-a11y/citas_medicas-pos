// Integración de H3.4 · Índice rápido O(1) de médicos por colegiatura (license) y slug
// respaldado por HashTable propia (src/shared/structures/hash-table.ts).
import { HashTable } from '../shared/structures/hash-table.ts';
import type { Doctor } from './doctor.model.ts';

export type DoctorLookupResult = {
  doctor: Doctor | undefined;
  elapsedMs: number;
  viaHashTable: boolean;
};

export type DoctorIndex = {
  readonly ready: boolean;
  readonly size: number;
  findByKey(rawKey: string): DoctorLookupResult;
};

function normalizeKey(value: string): string {
  return value.trim().toLowerCase();
}

export function createDoctorIndex(doctors: Doctor[]): DoctorIndex {
  const table = new HashTable<Doctor>();
  let ready = true;

  try {
    for (const doctor of doctors) {
      table.set(normalizeKey(doctor.slug), doctor);
      table.set(normalizeKey(doctor.license), doctor);
    }
  } catch {
    ready = false;
  }

  return {
    get ready(): boolean {
      return ready;
    },
    get size(): number {
      return ready ? table.size : 0;
    },
    findByKey(rawKey: string): DoctorLookupResult {
      const key = normalizeKey(rawKey);
      const start = performance.now();
      if (!key) {
        return { doctor: undefined, elapsedMs: performance.now() - start, viaHashTable: ready };
      }
      if (ready) {
        const doctor = table.get(key);
        return { doctor, elapsedMs: performance.now() - start, viaHashTable: true };
      }
      const doctor = doctors.find(
        (item) => normalizeKey(item.slug) === key || normalizeKey(item.license) === key,
      );
      return { doctor, elapsedMs: performance.now() - start, viaHashTable: false };
    },
  };
}
