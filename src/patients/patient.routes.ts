import { Router } from 'express';
import { PatientInput } from './patient.model.ts';
import type { PatientRepository } from './patient.repository.ts';
export function createPatientRouter(repo: PatientRepository) {
  const router = Router();
  router.get('/', async (_req, res) => { res.json(await repo.list()); });
  router.post('/', async (req, res) => { res.status(201).json(await repo.create(PatientInput.parse(req.body))); });
  return router;
}
