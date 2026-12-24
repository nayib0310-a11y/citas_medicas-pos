// Pruebas unitarias de H5.2 · Log de operaciones con descriptores de archivo y respaldos JSON.
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { openOperationLog, writeJsonBackup } from '../../src/shared/operation-log.ts';

const tempDirs: string[] = [];

async function makeTempDir(): Promise<string> {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'mednova-oplog-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    await rm(dir, { recursive: true, force: true });
  }
});

describe('OperationLog (H5.2)', () => {
  it('abre un descriptor, escribe líneas JSON append-only y cierra limpiamente', async () => {
    const dir = await makeTempDir();
    const logPath = path.join(dir, 'operaciones.log');
    const log = await openOperationLog(logPath);

    expect(log.fd).toBeGreaterThanOrEqual(0);
    await Promise.all([
      log.write({ action: 'create', entity: 'appointments', id: 1 }),
      log.write({ action: 'update', entity: 'appointments', id: 1 }),
      log.write({ action: 'delete', entity: 'appointments', id: 1 }),
    ]);
    await log.close();
    // Cerrar dos veces es idempotente.
    await log.close();

    await expect(log.write({ action: 'create', entity: 'tasks', id: 9 })).rejects.toThrow(/cerrado/i);

    const lines = (await readFile(logPath, 'utf8')).trim().split('\n');
    expect(lines).toHaveLength(3);
    const parsed = lines.map((line) => JSON.parse(line) as { timestamp: string; action: string; entity: string; id: number });
    expect(parsed.map((item) => item.action)).toEqual(['create', 'update', 'delete']);
    expect(parsed.every((item) => typeof item.timestamp === 'string' && item.entity === 'appointments')).toBe(true);
  });

  it('genera respaldos en JSON cerrando el descriptor de archivo', async () => {
    const dir = await makeTempDir();
    const backupPath = path.join(dir, 'backup.json');
    const payload = { createdAt: '2030-01-01T00:00:00.000Z', appointments: [{ id: 1 }] };

    const result = await writeJsonBackup(backupPath, payload);
    expect(result.bytes).toBeGreaterThan(0);
    expect(result.fd).toBeGreaterThanOrEqual(0);

    const saved = JSON.parse(await readFile(backupPath, 'utf8')) as typeof payload;
    expect(saved).toEqual(payload);
  });
});
