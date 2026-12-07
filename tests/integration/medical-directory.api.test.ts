import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try { process.loadEnvFile('.env'); } catch { /* CI supplies environment variables. */ }
const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

beforeEach(async () => {
  await pool.query('TRUNCATE appointments, schedule_blocks, doctor_specialties, patients, doctors, offices, specialties, tasks RESTART IDENTITY CASCADE');
  await pool.query("INSERT INTO specialties (name) VALUES ('Cardiología')");
  await pool.query("INSERT INTO offices (name, zone, address) VALUES ('Centro Médico', 'Chacao', 'Calle 1')");
  await pool.query("INSERT INTO doctors (slug, full_name, license, office_id, years_experience) VALUES ('ana-perez', 'Dra. Ana Pérez', 'MP-101', 1, 8)");
  await pool.query('INSERT INTO doctor_specialties (doctor_id, specialty_id) VALUES (1, 1)');
  await pool.query("INSERT INTO schedule_blocks (doctor_id, starts_at, ends_at) VALUES (1, '2030-01-01T10:00:00Z', '2030-01-01T10:30:00Z')");
});

afterAll(async () => { await pool.end(); });

describe('API del directorio médico', () => {
  it('entrega médicos con consultorio, zona y especialidad para la web', async () => {
    const response = await request(app).get('/api/doctors');
    expect(response.status).toBe(200);
    expect(response.body[0]).toMatchObject({ fullName: 'Dra. Ana Pérez', zone: 'Chacao', specialties: ['Cardiología'] });
  });

  it('lista especialidades y bloques disponibles de un médico', async () => {
    const specialties = await request(app).get('/api/specialties');
    const availability = await request(app).get('/api/availability').query({ doctorId: 1, from: '2029-12-31T00:00:00.000Z' });
    expect(specialties.body).toEqual([{ id: 1, name: 'Cardiología' }]);
    expect(availability.status).toBe(200);
    expect(availability.body).toHaveLength(1);
    expect(availability.body[0]).toMatchObject({ id: 1, doctorId: 1 });
  });

  it('crea paciente y bloque horario con validación HTTP', async () => {
    const patient = await request(app).post('/api/patients').send({ fullName: 'Luis Díaz', email: 'luis@example.test', phone: '04120000000' });
    const samePatient = await request(app).post('/api/patients').send({ fullName: 'Otro nombre', email: 'luis@example.test', phone: '04121111111' });
    const block = await request(app).post('/api/schedule-blocks').send({ doctorId: 1, startsAt: '2030-01-02T10:00:00.000Z', endsAt: '2030-01-02T10:30:00.000Z' });
    expect(patient.status).toBe(201);
    expect(samePatient.body).toMatchObject({ id: patient.body.id, fullName: 'Luis Díaz' });
    expect(block.status).toBe(201);
    expect((await request(app).post('/api/patients').send({ fullName: '', email: 'mal', phone: '' })).status).toBe(400);
  });
});
