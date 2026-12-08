import type { Pool } from '../shared/db.ts';
import type { Specialty, SpecialtyInput } from './specialty.model.ts';

export function createSpecialtyRepository(pool: Pool) {
  return {
    async list(): Promise<Specialty[]> {
      const { rows } = await pool.query<Specialty>('SELECT id, name FROM specialties ORDER BY name');
      return rows;
    },
    async create(input: SpecialtyInput): Promise<Specialty> {
      const { rows } = await pool.query<Specialty>('INSERT INTO specialties (name) VALUES ($1) RETURNING id, name', [input.name]);
      return rows[0]!;
    },
  };
}
export type SpecialtyRepository = ReturnType<typeof createSpecialtyRepository>;
