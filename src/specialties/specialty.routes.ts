import { Router } from 'express';
import { SpecialtyInput } from './specialty.model.ts';
import type { SpecialtyRepository } from './specialty.repository.ts';

export function createSpecialtyRouter(repo: SpecialtyRepository) {
  const router = Router();
  router.get('/', async (_req, res) => { res.json(await repo.list()); });
  router.post('/', async (req, res) => { res.status(201).json(await repo.create(SpecialtyInput.parse(req.body))); });
  return router;
}
