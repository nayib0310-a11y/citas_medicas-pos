import { Router } from 'express';
import type { OperationLog } from '../shared/operation-log.ts';
import { SpecialtyInput } from './specialty.model.ts';
import type { SpecialtyRepository } from './specialty.repository.ts';

export function createSpecialtyRouter(repo: SpecialtyRepository, operationLog?: OperationLog) {
  const router = Router();
  router.get('/', async (_req, res) => { res.json(await repo.list()); });
  router.post('/', async (req, res) => {
    const created = await repo.create(SpecialtyInput.parse(req.body));
    await operationLog?.write({ action: 'create', entity: 'specialties', id: created.id });
    res.status(201).json(created);
  });
  return router;
}
