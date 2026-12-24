import { Router } from 'express';
import type { OperationLog } from '../shared/operation-log.ts';
import { DoctorInput } from './doctor.model.ts';
import type { DoctorRepository } from './doctor.repository.ts';
export function createDoctorRouter(repo: DoctorRepository, operationLog?: OperationLog) {
  const router = Router();
  router.get('/', async (_req, res) => { res.json(await repo.list()); });
  router.post('/', async (req, res) => {
    const created = await repo.create(DoctorInput.parse(req.body));
    await operationLog?.write({ action: 'create', entity: 'doctors', id: created.id });
    res.status(201).json(created);
  });
  return router;
}
