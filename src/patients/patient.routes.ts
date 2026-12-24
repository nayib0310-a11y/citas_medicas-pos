import { Router } from 'express';
import type { OperationLog } from '../shared/operation-log.ts';
import { PatientInput } from './patient.model.ts';
import type { PatientRepository } from './patient.repository.ts';
export function createPatientRouter(repo: PatientRepository, operationLog?: OperationLog) {
  const router = Router();
  router.get('/', async (_req, res) => { res.json(await repo.list()); });
  router.post('/', async (req, res) => {
    const created = await repo.create(PatientInput.parse(req.body));
    await operationLog?.write({ action: 'create', entity: 'patients', id: created.id });
    res.status(201).json(created);
  });
  return router;
}
