import { Router } from 'express';
import { z } from 'zod';
import { ScheduleBlockInput } from './schedule.model.ts';
import type { ScheduleRepository } from './schedule.repository.ts';
export function createScheduleRouter(repo: ScheduleRepository) {
  const router = Router();
  router.get('/', async (req, res) => { res.json(await repo.list(z.coerce.number().int().positive().parse(req.query.doctorId))); });
  router.post('/', async (req, res) => { res.status(201).json(await repo.create(ScheduleBlockInput.parse(req.body))); });
  return router;
}
