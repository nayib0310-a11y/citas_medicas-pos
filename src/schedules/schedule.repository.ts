import type { Pool } from '../shared/db.ts';
import type { ScheduleBlock, ScheduleBlockInput, ScheduleCsvError } from './schedule.model.ts';
type Row = { id: number; doctor_id: number; starts_at: Date; ends_at: Date };
const map = (r: Row): ScheduleBlock => ({ id: r.id, doctorId: r.doctor_id, startsAt: r.starts_at.toISOString(), endsAt: r.ends_at.toISOString() });

export type CsvImportCandidate = {
  line: number;
  input: ScheduleBlockInput;
  raw: string;
};

const CHUNK_SIZE = 200;

export function createScheduleRepository(pool: Pool) {
  return {
    async list(doctorId: number): Promise<ScheduleBlock[]> {
      const { rows } = await pool.query<Row>('SELECT id, doctor_id, starts_at, ends_at FROM schedule_blocks WHERE doctor_id = $1 ORDER BY starts_at LIMIT 500', [doctorId]);
      return rows.map(map);
    },
    async listForExport(doctorId?: number): Promise<ScheduleBlock[]> {
      if (doctorId !== undefined) {
        const { rows } = await pool.query<Row>('SELECT id, doctor_id, starts_at, ends_at FROM schedule_blocks WHERE doctor_id = $1 ORDER BY doctor_id, starts_at LIMIT 10000', [doctorId]);
        return rows.map(map);
      }
      const { rows } = await pool.query<Row>('SELECT id, doctor_id, starts_at, ends_at FROM schedule_blocks ORDER BY doctor_id, starts_at LIMIT 10000');
      return rows.map(map);
    },
    async create(input: ScheduleBlockInput): Promise<ScheduleBlock> {
      const { rows } = await pool.query<Row>('INSERT INTO schedule_blocks (doctor_id, starts_at, ends_at) VALUES ($1, $2, $3) RETURNING id, doctor_id, starts_at, ends_at', [input.doctorId, input.startsAt, input.endsAt]);
      return map(rows[0]!);
    },
    async importBatch(candidates: CsvImportCandidate[]): Promise<{ imported: number; errors: ScheduleCsvError[] }> {
      if (candidates.length === 0) return { imported: 0, errors: [] };

      const errors: ScheduleCsvError[] = [];
      const uniqueDoctorIds = [...new Set(candidates.map((item) => item.input.doctorId))];
      const existingDoctorsRes = await pool.query<{ id: number }>(
        'SELECT id FROM doctors WHERE id = ANY($1::int[])',
        [uniqueDoctorIds],
      );
      const validDoctorIds = new Set(existingDoctorsRes.rows.map((row) => row.id));

      const ready: CsvImportCandidate[] = [];
      for (const candidate of candidates) {
        if (!validDoctorIds.has(candidate.input.doctorId)) {
          errors.push({
            line: candidate.line,
            message: `El médico con doctor_id=${candidate.input.doctorId} no existe`,
            raw: candidate.raw,
          });
          continue;
        }
        ready.push(candidate);
      }

      let imported = 0;
      for (let offset = 0; offset < ready.length; offset += CHUNK_SIZE) {
        const chunk = ready.slice(offset, offset + CHUNK_SIZE);
        const placeholders: string[] = [];
        const params: Array<number | string> = [];
        chunk.forEach((item, index) => {
          const base = index * 3;
          placeholders.push(`($${base + 1}, $${base + 2}, $${base + 3})`);
          params.push(item.input.doctorId, item.input.startsAt, item.input.endsAt);
        });

        const insertedRes = await pool.query<{ doctor_id: number; starts_at: Date }>(
          `INSERT INTO schedule_blocks (doctor_id, starts_at, ends_at) VALUES ${placeholders.join(', ')} ON CONFLICT (doctor_id, starts_at) DO NOTHING RETURNING doctor_id, starts_at`,
          params,
        );
        const insertedKeys = new Set(
          insertedRes.rows.map((row) => `${row.doctor_id}|${row.starts_at.toISOString()}`),
        );

        for (const item of chunk) {
          const key = `${item.input.doctorId}|${new Date(item.input.startsAt).toISOString()}`;
          if (insertedKeys.has(key)) {
            imported++;
          } else {
            errors.push({
              line: item.line,
              message: 'Bloque duplicado: ya existe un bloque para ese médico en esa fecha y hora',
              raw: item.raw,
            });
          }
        }
      }

      return { imported, errors };
    },
  };
}
export type ScheduleRepository = ReturnType<typeof createScheduleRepository>;
