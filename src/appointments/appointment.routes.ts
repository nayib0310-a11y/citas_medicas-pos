import { Router } from 'express';
import { z } from 'zod';
import { AppointmentInput, AppointmentUpdate } from './appointment.model.ts';
import type { AppointmentRepository } from './appointment.repository.ts';

const IdParam = z.coerce.number().int().positive();
export function createAppointmentRouter(repo: AppointmentRepository): Router {
  const router = Router();
  router.get('/', async (_req, res) => { res.json(await repo.list()); });
  router.get('/:id', async (req, res) => {
    const item = await repo.findById(IdParam.parse(req.params.id));
    if (!item) { res.status(404).json({ error: 'Cita no encontrada' }); return; }
    res.json(item);
  });
  router.post('/', async (req, res) => { res.status(201).json(await repo.create(AppointmentInput.parse(req.body))); });
  router.put('/:id', async (req, res) => {
    const item = await repo.update(IdParam.parse(req.params.id), AppointmentUpdate.parse(req.body));
    if (!item) { res.status(404).json({ error: 'Cita no encontrada' }); return; }
    res.json(item);
  });
  router.delete('/:id', async (req, res) => { res.sendStatus((await repo.remove(IdParam.parse(req.params.id))) ? 204 : 404); });
  return router;
}
