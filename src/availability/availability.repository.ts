import type { Pool } from '../shared/db.ts';
import type { AvailableBlock, AvailabilityQuery } from './availability.model.ts';
type Row = { id: number; doctor_id: number; starts_at: Date; ends_at: Date };
export function createAvailabilityRepository(pool: Pool) {
  return {
    async list(input: AvailabilityQuery): Promise<AvailableBlock[]> {
      const { rows } = await pool.query<Row>(`SELECT b.id, b.doctor_id, b.starts_at, b.ends_at
        FROM schedule_blocks b LEFT JOIN appointments a ON a.block_id = b.id AND a.status = 'confirmed'
        WHERE b.doctor_id = $1 AND b.starts_at >= $2 AND a.id IS NULL
        ORDER BY b.starts_at LIMIT 500`, [input.doctorId, input.from]);
      return rows.map((r) => ({ id: r.id, doctorId: r.doctor_id, startsAt: r.starts_at.toISOString(), endsAt: r.ends_at.toISOString() }));
    },
  };
}
export type AvailabilityRepository = ReturnType<typeof createAvailabilityRepository>;
