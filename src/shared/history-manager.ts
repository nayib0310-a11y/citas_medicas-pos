// Historia H3.2 · Gestor de Deshacer / Rehacer usando la Pila (Stack) propia.
// Mantiene dos pilas LIFO: una para estados anteriores (`undoStack`) y otra para
// estados deshechos (`redoStack`). Cada acción nueva limpia la pila de rehacer.
import { Stack } from './structures/stack.ts';

export class UndoRedoManager<T> {
  #undoStack = new Stack<T>();
  #redoStack = new Stack<T>();
  #current: T;

  constructor(initialState: T) {
    this.#current = initialState;
  }

  get current(): T {
    return this.#current;
  }

  get canUndo(): boolean {
    return !this.#undoStack.isEmpty();
  }

  get canRedo(): boolean {
    return !this.#redoStack.isEmpty();
  }

  get undoCount(): number {
    return this.#undoStack.size;
  }

  get redoCount(): number {
    return this.#redoStack.size;
  }

  /** Registra un nuevo estado y limpia la pila de rehacer. O(1). */
  record(nextState: T): void {
    this.#undoStack.push(this.#current);
    this.#current = nextState;
    this.#redoStack.clear();
  }

  /** Deshace la última acción y devuelve el estado restaurado. O(1). */
  undo(): T | undefined {
    const previous = this.#undoStack.pop();
    if (previous === undefined) return undefined;
    this.#redoStack.push(this.#current);
    this.#current = previous;
    return previous;
  }

  /** Rehace la última acción deshecha y devuelve el estado restaurado. O(1). */
  redo(): T | undefined {
    const next = this.#redoStack.pop();
    if (next === undefined) return undefined;
    this.#undoStack.push(this.#current);
    this.#current = next;
    return next;
  }
}

function isEditableTextElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target.tagName === 'TEXTAREA') return true;
  if (target.tagName === 'INPUT') {
    const type = (target as HTMLInputElement).type.toLowerCase();
    return ['text', 'email', 'tel', 'search', 'url', 'password', 'number'].includes(type);
  }
  return false;
}

/**
 * Conecta los atajos globales Ctrl+Z (deshacer) y Ctrl+Y / Ctrl+Shift+Z (rehacer)
 * sin interferir cuando el usuario edita texto dentro de un campo de formulario.
 */
export function bindUndoRedoShortcuts({
  onUndo,
  onRedo,
}: {
  onUndo: () => void;
  onRedo: () => void;
}): () => void {
  const listener = (event: KeyboardEvent): void => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    if (isEditableTextElement(event.target)) return;

    const key = event.key.toLowerCase();
    if (key === 'z' && !event.shiftKey) {
      event.preventDefault();
      onUndo();
    } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
      event.preventDefault();
      onRedo();
    }
  };

  window.addEventListener('keydown', listener);
  return () => window.removeEventListener('keydown', listener);
}
