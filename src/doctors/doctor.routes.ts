import { Router } from 'express';
import { DoctorInput } from './doctor.model.ts';
import type { DoctorRepository } from './doctor.repository.ts';
export function createDoctorRouter(repo: DoctorRepository) {
  const router = Router();
  router.get('/', async (_req, res) => { res.json(await repo.list()); });
  router.post('/', async (req, res) => { res.status(201).json(await repo.create(DoctorInput.parse(req.body))); });
  return router;
}
