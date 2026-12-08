import type { Pool } from '../shared/db.ts';
import type { ScheduleBlock, ScheduleBlockInput } from './schedule.model.ts';
type Row = { id: number; doctor_id: number; starts_at: Date; ends_at: Date };
const map = (r: Row): ScheduleBlock => ({ id: r.id, doctorId: r.doctor_id, startsAt: r.starts_at.toISOString(), endsAt: r.ends_at.toISOString() });
export function createScheduleRepository(pool: Pool) {
  return {
    async list(doctorId: number): Promise<ScheduleBlock[]> {
      const { rows } = await pool.query<Row>('SELECT id, doctor_id, starts_at, ends_at FROM schedule_blocks WHERE doctor_id = $1 ORDER BY starts_at LIMIT 500', [doctorId]);
      return rows.map(map);
    },
    async create(input: ScheduleBlockInput): Promise<ScheduleBlock> {
      const { rows } = await pool.query<Row>('INSERT INTO schedule_blocks (doctor_id, starts_at, ends_at) VALUES ($1, $2, $3) RETURNING id, doctor_id, starts_at, ends_at', [input.doctorId, input.startsAt, input.endsAt]);
      return map(rows[0]!);
    },
  };
}
export type ScheduleRepository = ReturnType<typeof createScheduleRepository>;
