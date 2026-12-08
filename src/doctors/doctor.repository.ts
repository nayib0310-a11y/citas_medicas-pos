import type { Pool } from '../shared/db.ts';
import type { Doctor, DoctorInput } from './doctor.model.ts';
type Row = { id: number; slug: string; full_name: string; license: string; office_id: number; zone: string; office_name: string; address: string; years_experience: number; specialties: string[] };
const columns = `d.id, d.slug, d.full_name, d.license, d.office_id, o.zone, o.name AS office_name, o.address, d.years_experience, COALESCE(array_agg(s.name ORDER BY s.name) FILTER (WHERE s.id IS NOT NULL), ARRAY[]::varchar[]) AS specialties`;
const map = (r: Row): Doctor => ({ id: r.id, slug: r.slug, fullName: r.full_name, license: r.license, officeId: r.office_id, zone: r.zone, officeName: r.office_name, address: r.address, yearsExperience: r.years_experience, specialties: r.specialties });
export function createDoctorRepository(pool: Pool) {
  return {
    async list(): Promise<Doctor[]> {
      const { rows } = await pool.query<Row>(`SELECT ${columns} FROM doctors d JOIN offices o ON o.id = d.office_id LEFT JOIN doctor_specialties ds ON ds.doctor_id = d.id LEFT JOIN specialties s ON s.id = ds.specialty_id WHERE d.active = true GROUP BY d.id, o.id ORDER BY d.full_name`);
      return rows.map(map);
    },
    async create(input: DoctorInput): Promise<Doctor> {
      const { rows } = await pool.query<{ id: number; slug: string; full_name: string; license: string; office_id: number; zone: string; office_name: string; address: string; years_experience: number; specialties: string[] }>(`INSERT INTO doctors (slug, full_name, license, office_id) VALUES ($1, $2, $3, $4) RETURNING id, slug, full_name, license, office_id, 0::smallint AS years_experience, ''::varchar AS zone, ''::varchar AS office_name, ''::varchar AS address, ARRAY[]::varchar[] AS specialties`, [input.slug, input.fullName, input.license, input.officeId]);
      return map(rows[0]!);
    },
  };
}
export type DoctorRepository = ReturnType<typeof createDoctorRepository>;
