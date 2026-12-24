// Integración de H3.1 · Historial navegable de especialistas visitados
// respaldado por DoublyLinkedList (src/shared/structures/linked-list.ts).
import { DoublyLinkedList } from '../shared/structures/linked-list.ts';

export type VisitedDoctor = {
  id: number;
  fullName: string;
  specialty: string;
  zone: string;
  visitedAt: string;
};

export type DoctorHistory = {
  readonly ready: boolean;
  visit(doctor: Omit<VisitedDoctor, 'visitedAt'>): void;
  entries(): VisitedDoctor[];
  removeAt(index: number): VisitedDoctor | undefined;
  previousOf(doctorId: number): VisitedDoctor | undefined;
  nextOf(doctorId: number): VisitedDoctor | undefined;
};

const STORAGE_KEY = 'mednova.doctor.history';
const MAX_HISTORY = 12;

function loadStored(storageKey: string): VisitedDoctor[] {
  try {
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VisitedDoctor[]) : [];
  } catch {
    return [];
  }
}

function saveStored(storageKey: string, items: VisitedDoctor[]): void {
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    // Si el navegador restringe sessionStorage, el historial vive en memoria.
  }
}

export function createDoctorHistory(storageKey = STORAGE_KEY): DoctorHistory {
  const list = new DoublyLinkedList<VisitedDoctor>();
  let ready = true;

  try {
    for (const item of loadStored(storageKey)) {
      list.append(item);
    }
    list.toArray();
  } catch {
    ready = false;
  }

  return {
    get ready(): boolean {
      return ready;
    },
    visit(doctor: Omit<VisitedDoctor, 'visitedAt'>): void {
      if (!ready) return;
      const current = list.toArray();
      const existingIndex = current.findIndex((item) => item.id === doctor.id);
      if (existingIndex !== -1) {
        list.removeAt(existingIndex);
      }
      list.append({ ...doctor, visitedAt: new Date().toISOString() });
      while (list.size > MAX_HISTORY) {
        list.removeAt(0);
      }
      saveStored(storageKey, list.toArray());
    },
    entries(): VisitedDoctor[] {
      if (!ready) return [];
      return list.toArray();
    },
    removeAt(index: number): VisitedDoctor | undefined {
      if (!ready) return undefined;
      const removed = list.removeAt(index);
      if (removed) saveStored(storageKey, list.toArray());
      return removed;
    },
    previousOf(doctorId: number): VisitedDoctor | undefined {
      if (!ready) return undefined;
      const items = list.toArray();
      const idx = items.findIndex((item) => item.id === doctorId);
      return idx > 0 ? items[idx - 1] : undefined;
    },
    nextOf(doctorId: number): VisitedDoctor | undefined {
      if (!ready) return undefined;
      const items = list.toArray();
      const idx = items.findIndex((item) => item.id === doctorId);
      return idx >= 0 && idx < items.length - 1 ? items[idx + 1] : undefined;
    },
  };
}
