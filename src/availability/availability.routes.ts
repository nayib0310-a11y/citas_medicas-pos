import { Router } from 'express';
import { AvailabilityQuery } from './availability.model.ts';
import type { AvailabilityRepository } from './availability.repository.ts';
export function createAvailabilityRouter(repo: AvailabilityRepository) {
  const router = Router();
  router.get('/', async (req, res) => { res.json(await repo.list(AvailabilityQuery.parse(req.query))); });
  return router;
}
