import type { Pool } from '../shared/db.ts';
import type { Appointment, AppointmentInput, AppointmentUpdate } from './appointment.model.ts';

type Row = { id: number; confirmation_code: string; patient_id: number; block_id: number; status: Appointment['status']; reason: string | null; created_at: Date; modality: Appointment['modality'] };
const columns = 'id, confirmation_code, patient_id, block_id, status, reason, created_at, modality';
const convert = (row: Row): Appointment => ({ id: row.id, confirmationCode: row.confirmation_code, patientId: row.patient_id, blockId: row.block_id, status: row.status, reason: row.reason, createdAt: row.created_at.toISOString(), modality: row.modality });

export function createAppointmentRepository(pool: Pool) {
  return {
    async list(): Promise<Appointment[]> {
      const { rows } = await pool.query<Row>(`SELECT ${columns} FROM appointments ORDER BY created_at DESC, id DESC LIMIT 500`);
      return rows.map(convert);
    },
    async findById(id: number): Promise<Appointment | null> {
      const { rows } = await pool.query<Row>(`SELECT ${columns} FROM appointments WHERE id = $1`, [id]);
      return rows[0] ? convert(rows[0]) : null;
    },
    async create(input: AppointmentInput): Promise<Appointment> {
      const code = `CITA-${crypto.randomUUID().slice(0, 12)}`;
      const { rows } = await pool.query<Row>(`INSERT INTO appointments (confirmation_code, patient_id, block_id, reason, modality) VALUES ($1, $2, $3, $4, $5) RETURNING ${columns}`, [code, input.patientId, input.blockId, input.reason ?? null, input.modality ?? 'presencial']);
      return convert(rows[0]!);
    },
    async update(id: number, input: AppointmentUpdate): Promise<Appointment | null> {
      const { rows } = await pool.query<Row>(`UPDATE appointments SET status = $2, reason = COALESCE($3, reason), modality = COALESCE($4, modality) WHERE id = $1 RETURNING ${columns}`, [id, input.status, input.reason ?? null, input.modality ?? null]);
      return rows[0] ? convert(rows[0]) : null;
    },
    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM appointments WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },
  };
}
export type AppointmentRepository = ReturnType<typeof createAppointmentRepository>;
