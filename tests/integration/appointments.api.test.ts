import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try { process.loadEnvFile('.env'); } catch { /* CI supplies environment variables. */ }
const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });
beforeEach(async () => {
  await pool.query('TRUNCATE appointments, schedule_blocks, doctor_specialties, patients, doctors, offices, specialties, tasks RESTART IDENTITY CASCADE');
  await pool.query("INSERT INTO offices (name, zone, address) VALUES ('Centro', 'Norte', 'Calle 1')");
  await pool.query("INSERT INTO doctors (slug, full_name, license, office_id) VALUES ('ana-perez', 'Ana Pérez', 'MP-1', 1)");
  await pool.query("INSERT INTO patients (full_name, email, phone) VALUES ('Luis Díaz', 'luis@example.test', '04120000000')");
  await pool.query("INSERT INTO schedule_blocks (doctor_id, starts_at, ends_at) VALUES (1, '2030-01-01T10:00:00Z', '2030-01-01T10:30:00Z')");
});
afterAll(async () => { await pool.end(); });
describe('API /api/appointments', () => {
  it('completes appointment CRUD with parameterized data', async () => {
    const created = await request(app).post('/api/appointments').send({ patientId: 1, blockId: 1, reason: 'Control', modality: 'online' });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ status: 'confirmed', modality: 'online' });
    expect((await request(app).get('/api/appointments')).body).toHaveLength(1);
    expect((await request(app).get(`/api/appointments/${created.body.id}`)).status).toBe(200);
    expect((await request(app).put(`/api/appointments/${created.body.id}`).send({ status: 'cancelled' })).body).toMatchObject({ status: 'cancelled', modality: 'online' });
    expect((await request(app).delete(`/api/appointments/${created.body.id}`)).status).toBe(204);
  });
  it('validates payload and missing IDs', async () => {
    expect((await request(app).post('/api/appointments').send({ patientId: 0, blockId: 1 })).status).toBe(400);
    expect((await request(app).post('/api/appointments').send({ patientId: 1, blockId: 1, modality: 'telepatía' })).status).toBe(400);
    expect((await request(app).get('/api/appointments/999')).status).toBe(404);
  });

  it('prevents a second confirmed reservation for the same block with 409', async () => {
    const first = await request(app).post('/api/appointments').send({ patientId: 1, blockId: 1 });
    const second = await request(app).post('/api/appointments').send({ patientId: 1, blockId: 1 });
    expect(first.status).toBe(201);
    expect(second.status).toBe(409);
  });
});
