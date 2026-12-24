import { Router } from 'express';
import { z } from 'zod';
import type { OperationLog } from '../shared/operation-log.ts';
import { AppointmentInput, AppointmentUpdate } from './appointment.model.ts';
import type { AppointmentRepository } from './appointment.repository.ts';

const IdParam = z.coerce.number().int().positive();
export function createAppointmentRouter(repo: AppointmentRepository, operationLog?: OperationLog): Router {
  const router = Router();
  router.get('/', async (_req, res) => { res.json(await repo.list()); });
  router.get('/:id', async (req, res) => {
    const item = await repo.findById(IdParam.parse(req.params.id));
    if (!item) { res.status(404).json({ error: 'Cita no encontrada' }); return; }
    res.json(item);
  });
  router.post('/', async (req, res) => {
    const created = await repo.create(AppointmentInput.parse(req.body));
    await operationLog?.write({ action: 'create', entity: 'appointments', id: created.id });
    res.status(201).json(created);
  });
  router.put('/:id', async (req, res) => {
    const item = await repo.update(IdParam.parse(req.params.id), AppointmentUpdate.parse(req.body));
    if (!item) { res.status(404).json({ error: 'Cita no encontrada' }); return; }
    await operationLog?.write({ action: 'update', entity: 'appointments', id: item.id });
    res.json(item);
  });
  router.delete('/:id', async (req, res) => {
    const id = IdParam.parse(req.params.id);
    const removed = await repo.remove(id);
    if (removed) await operationLog?.write({ action: 'delete', entity: 'appointments', id });
    res.sendStatus(removed ? 204 : 404);
  });
  return router;
}
