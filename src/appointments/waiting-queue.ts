// Integración de H3.3 · Cola FIFO de turnos / sala de espera por especialista
// respaldada por Queue (src/shared/structures/queue.ts).
import { Queue } from '../shared/structures/queue.ts';

export type WaitingTurn = {
  turnNumber: number;
  patientName: string;
  confirmationCode: string;
  modality: 'presencial' | 'online';
  enqueuedAt: string;
};

export type WaitingQueue = {
  readonly ready: boolean;
  readonly size: number;
  enqueue(input: Omit<WaitingTurn, 'turnNumber' | 'enqueuedAt'>): WaitingTurn | undefined;
  attendNext(): WaitingTurn | undefined;
  nextUp(): WaitingTurn | undefined;
  list(): WaitingTurn[];
};

const STORAGE_PREFIX = 'mednova.waiting.queue';

function readStored(storageKey: string): WaitingTurn[] {
  try {
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WaitingTurn[]) : [];
  } catch {
    return [];
  }
}

function writeStored(storageKey: string, items: WaitingTurn[]): void {
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    // Si sessionStorage no está disponible, la cola funciona en memoria.
  }
}

export function createWaitingQueue(doctorId: number): WaitingQueue {
  const storageKey = `${STORAGE_PREFIX}.${doctorId}`;
  const queue = new Queue<WaitingTurn>();
  const mirror: WaitingTurn[] = [];
  let nextTurnNumber = 1;
  let ready = true;

  try {
    for (const item of readStored(storageKey)) {
      queue.enqueue(item);
      mirror.push(item);
      if (item.turnNumber >= nextTurnNumber) {
        nextTurnNumber = item.turnNumber + 1;
      }
    }
    queue.peek();
  } catch {
    ready = false;
  }

  return {
    get ready(): boolean {
      return ready;
    },
    get size(): number {
      return ready ? queue.size : 0;
    },
    enqueue(input: Omit<WaitingTurn, 'turnNumber' | 'enqueuedAt'>): WaitingTurn | undefined {
      if (!ready) return undefined;
      const turn: WaitingTurn = {
        turnNumber: nextTurnNumber++,
        patientName: input.patientName,
        confirmationCode: input.confirmationCode,
        modality: input.modality,
        enqueuedAt: new Date().toISOString(),
      };
      queue.enqueue(turn);
      mirror.push(turn);
      writeStored(storageKey, mirror);
      return turn;
    },
    attendNext(): WaitingTurn | undefined {
      if (!ready) return undefined;
      const attended = queue.dequeue();
      if (attended) {
        mirror.shift();
        writeStored(storageKey, mirror);
      }
      return attended;
    },
    nextUp(): WaitingTurn | undefined {
      return ready ? queue.peek() : undefined;
    },
    list(): WaitingTurn[] {
      return [...mirror];
    },
  };
}
