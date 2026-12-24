// Pruebas unitarias de H3.2 · Gestor de deshacer y rehacer basado en Stack.
import { describe, expect, it } from 'vitest';
import { UndoRedoManager } from '../../src/shared/history-manager.ts';

describe('UndoRedoManager (H3.2)', () => {
  it('deshace y rehace cambios de filtros de resultados', () => {
    const manager = new UndoRedoManager({ especialidad: '', zona: '', modalidad: '', hoy: false });
    expect(manager.canUndo).toBe(false);
    expect(manager.canRedo).toBe(false);

    manager.record({ especialidad: 'Cardiología', zona: '', modalidad: '', hoy: false });
    manager.record({ especialidad: 'Cardiología', zona: 'Chacao', modalidad: 'presencial', hoy: true });

    expect(manager.undoCount).toBe(2);
    expect(manager.undo()).toEqual({ especialidad: 'Cardiología', zona: '', modalidad: '', hoy: false });
    expect(manager.canRedo).toBe(true);
    expect(manager.undo()).toEqual({ especialidad: '', zona: '', modalidad: '', hoy: false });
    expect(manager.undo()).toBeUndefined();

    expect(manager.redo()).toEqual({ especialidad: 'Cardiología', zona: '', modalidad: '', hoy: false });
    expect(manager.redo()).toEqual({ especialidad: 'Cardiología', zona: 'Chacao', modalidad: 'presencial', hoy: true });
    expect(manager.redo()).toBeUndefined();
  });

  it('limpia la pila de rehacer al registrar una nueva selección de agenda', () => {
    const manager = new UndoRedoManager({ day: '2030-01-01', blockId: 0, modality: 'presencial' });
    manager.record({ day: '2030-01-01', blockId: 10, modality: 'presencial' });
    manager.record({ day: '2030-01-02', blockId: 25, modality: 'online' });

    manager.undo();
    expect(manager.canRedo).toBe(true);

    manager.record({ day: '2030-01-01', blockId: 12, modality: 'online' });
    expect(manager.canRedo).toBe(false);
    expect(manager.redo()).toBeUndefined();
    expect(manager.current).toEqual({ day: '2030-01-01', blockId: 12, modality: 'online' });
  });
});
