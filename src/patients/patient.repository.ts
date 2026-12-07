import type { Pool } from '../shared/db.ts';
import type { Patient, PatientInput } from './patient.model.ts';
type Row = { id: number; full_name: string; email: string; phone: string };
const map = (r: Row): Patient => ({ id: r.id, fullName: r.full_name, email: r.email, phone: r.phone });
export function createPatientRepository(pool: Pool) {
  return {
    async list(): Promise<Patient[]> {
      const { rows } = await pool.query<Row>('SELECT id, full_name, email, phone FROM patients ORDER BY full_name LIMIT 500');
      return rows.map(map);
    },
    async create(input: PatientInput): Promise<Patient> {
      const inserted = await pool.query<Row>('INSERT INTO patients (full_name, email, phone) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING id, full_name, email, phone', [input.fullName, input.email, input.phone]);
      if (inserted.rows[0]) return map(inserted.rows[0]);
      const existing = await pool.query<Row>('SELECT id, full_name, email, phone FROM patients WHERE email = $1', [input.email]);
      return map(existing.rows[0]!);
    },
  };
}
export type PatientRepository = ReturnType<typeof createPatientRepository>;
