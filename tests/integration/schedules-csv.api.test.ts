// Pruebas de integración de H5.2 (log con descriptores + respaldos JSON) y H5.3 (CSV de bloques).
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';
import { openOperationLog } from '../../src/shared/operation-log.ts';

try { process.loadEnvFile('.env'); } catch { /* CI supplies environment variables. */ }
const pool = createPool(process.env.TEST_DATABASE_URL!);
const tempDir = await mkdtemp(path.join(os.tmpdir(), 'mednova-sprint3-int-'));
const logPath = path.join(tempDir, 'operaciones.log');
const operationLog = await openOperationLog(logPath);
const app = createApp({ pool, operationLog, backupDir: tempDir });

beforeEach(async () => {
  await pool.query('TRUNCATE appointments, schedule_blocks, doctor_specialties, patients, doctors, offices, specialties, tasks RESTART IDENTITY CASCADE');
  await pool.query("INSERT INTO offices (name, zone, address) VALUES ('Centro', 'Chacao', 'Av. Principal')");
  await pool.query("INSERT INTO doctors (slug, full_name, license, office_id) VALUES ('dra-ana', 'Dra. Ana Pérez', 'MP-1001', 1)");
});

afterAll(async () => {
  await operationLog.close();
  await pool.end();
  await rm(tempDir, { recursive: true, force: true });
});

describe('API CSV bloques horarios (H5.3) y Log/Respaldos (H5.2)', () => {
  it('importa 1.000 filas válidas y reporta errores línea por línea', async () => {
    const baseMs = Date.parse('2032-01-01T08:00:00.000Z');
    const lines = ['doctor_id,starts_at,ends_at'];
    for (let i = 0; i < 1000; i++) {
      const start = new Date(baseMs + i * 30 * 60_000).toISOString();
      const end = new Date(baseMs + (i + 1) * 30 * 60_000).toISOString();
      lines.push(`1,${start},${end}`);
    }
    // Línea 1002: ends_at anterior a starts_at
    lines.push('1,2033-01-01T10:30:00.000Z,2033-01-01T10:00:00.000Z');
    // Línea 1003: doctor_id inexistente
    lines.push('999,2033-01-01T11:00:00.000Z,2033-01-01T11:30:00.000Z');
    // Línea 1004: duplicado dentro del archivo (misma hora que fila 0)
    lines.push(`1,${new Date(baseMs).toISOString()},${new Date(baseMs + 30 * 60_000).toISOString()}`);
    // Línea 1005: columnas incompletas
    lines.push('1,2033-01-01T12:00:00.000Z');

    const res = await request(app)
      .post('/api/schedule-blocks/import')
      .set('Content-Type', 'text/csv')
      .send(lines.join('\n'));

    expect(res.status).toBe(200);
    expect(res.body.totalRows).toBe(1004);
    expect(res.body.imported).toBe(1000);
    expect(res.body.errors.map((e: { line: number }) => e.line)).toEqual([1002, 1003, 1004, 1005]);

    const exported = await request(app).get('/api/schedule-blocks/export?doctorId=1');
    expect(exported.status).toBe(200);
    expect(exported.headers['content-type']).toMatch(/text\/csv/);
    const exportedLines = exported.text.trim().split('\n');
    expect(exportedLines[0]).toBe('doctor_id,starts_at,ends_at');
    expect(exportedLines).toHaveLength(1001);
  });

  it('rechaza CSV con cabeceras incorrectas con 400', async () => {
    const res = await request(app)
      .post('/api/schedule-blocks/import')
      .send({ csv: 'medico,inicio,fin\n1,2032-01-01T08:00:00Z,2032-01-01T08:30:00Z' });
    expect(res.status).toBe(400);
  });

  it('genera respaldo JSON y registra las operaciones en el descriptor del log', async () => {
    const backupRes = await request(app).post('/api/backups');
    expect(backupRes.status).toBe(201);
    expect(backupRes.body.file).toMatch(/^backup-.*\.json$/);

    const backupFile = JSON.parse(
      await readFile(path.join(tempDir, backupRes.body.file as string), 'utf8'),
    ) as { doctors: unknown[] };
    expect(backupFile.doctors).toHaveLength(1);

    const logText = await readFile(logPath, 'utf8');
    expect(logText).toContain('"action":"backup"');
  });
});
