// Rutas HTTP de la entidad de ejemplo. Cada ruta: valida la entrada con Zod,
// llama al repositorio y responde con el código HTTP correcto.
//
//   GET    /api/tasks       200 lista
//   GET    /api/tasks/:id   200 una tarea · 404 si no existe
//   POST   /api/tasks       201 creada    · 400 si los datos no son válidos
//   PUT    /api/tasks/:id   200 editada   · 400 · 404
//   DELETE /api/tasks/:id   204 sin contenido · 404
import { Router } from 'express';
import { z } from 'zod';
import type { OperationLog } from '../shared/operation-log.ts';
import { TaskInput } from './task.model.ts';
import type { TaskRepository } from './task.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createTaskRouter(tasks: TaskRepository, operationLog?: OperationLog): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await tasks.list());
  });

  router.get('/:id', async (req, res) => {
    const task = await tasks.findById(IdParam.parse(req.params.id));
    if (!task) {
      res.status(404).json({ error: 'Tarea no encontrada' });
      return;
    }
    res.json(task);
  });

  router.post('/', async (req, res) => {
    const input = TaskInput.parse(req.body);
    const created = await tasks.create(input);
    await operationLog?.write({ action: 'create', entity: 'tasks', id: created.id });
    res.status(201).json(created);
  });

  router.put('/:id', async (req, res) => {
    const task = await tasks.update(IdParam.parse(req.params.id), TaskInput.parse(req.body));
    if (!task) {
      res.status(404).json({ error: 'Tarea no encontrada' });
      return;
    }
    await operationLog?.write({ action: 'update', entity: 'tasks', id: task.id });
    res.json(task);
  });

  router.delete('/:id', async (req, res) => {
    const id = IdParam.parse(req.params.id);
    const removed = await tasks.remove(id);
    if (removed) await operationLog?.write({ action: 'delete', entity: 'tasks', id });
    res.status(removed ? 204 : 404).end();
  });

  return router;
}
