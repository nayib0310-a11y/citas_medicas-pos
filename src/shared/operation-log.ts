// Historia H5.2 · Log de operaciones con descriptores de archivo (Unidad 3).
//
// Abre el archivo UNA sola vez con `open(..., 'a')` de 'node:fs/promises' para obtener
// un FileHandle (descriptor de archivo gestionado por el sistema operativo), escribe
// cada operación de escritura como una línea JSON (formato JSON Lines / append-only)
// y cierra explícitamente el descriptor al apagar el servidor.
import { mkdir, open, type FileHandle } from 'node:fs/promises';
import path from 'node:path';
import { logger } from './logger.ts';

export type OperationEntry = {
  action: string;
  entity: string;
  id?: number;
  details?: Record<string, unknown>;
};

export type OperationLog = {
  readonly fd: number;
  readonly path: string;
  write(entry: OperationEntry): Promise<void>;
  close(): Promise<void>;
};

export type BackupResult = {
  path: string;
  bytes: number;
  fd: number;
};

export async function openOperationLog(filePath: string): Promise<OperationLog> {
  const resolvedPath = path.resolve(filePath);
  await mkdir(path.dirname(resolvedPath), { recursive: true });

  // Abrimos el archivo una única vez en modo 'a' (append-only):
  // el sistema operativo asigna un número entero de descriptor (handle.fd).
  const handle: FileHandle = await open(resolvedPath, 'a');
  const fd = handle.fd;
  logger.info(`Log de operaciones abierto en ${resolvedPath} (fd=${fd})`);

  let closed = false;
  let writeQueue: Promise<void> = Promise.resolve();

  return {
    get fd(): number {
      return fd;
    },
    get path(): string {
      return resolvedPath;
    },
    write(entry: OperationEntry): Promise<void> {
      if (closed) {
        return Promise.reject(new Error('El log de operaciones ya fue cerrado.'));
      }
      const line = `${JSON.stringify({ timestamp: new Date().toISOString(), ...entry })}\n`;
      // Encadenamos escrituras para que varias peticiones concurrentes no mezclen líneas.
      writeQueue = writeQueue.then(async () => {
        await handle.write(line, null, 'utf8');
      });
      return writeQueue;
    },
    async close(): Promise<void> {
      if (closed) return;
      closed = true;
      await writeQueue;
      await handle.close();
      logger.info(`Descriptor de log cerrado correctamente (fd=${fd}).`);
    },
  };
}

/**
 * Escribe un respaldo en formato JSON usando un descriptor de archivo explícito
 * (`open` -> `write` -> `close` en bloque finally para nunca filtrar descriptores).
 */
export async function writeJsonBackup(filePath: string, data: unknown): Promise<BackupResult> {
  const resolvedPath = path.resolve(filePath);
  await mkdir(path.dirname(resolvedPath), { recursive: true });
  const handle = await open(resolvedPath, 'w');
  const fd = handle.fd;
  try {
    const payload = `${JSON.stringify(data, null, 2)}\n`;
    const { bytesWritten } = await handle.write(payload, 0, 'utf8');
    return { path: resolvedPath, bytes: bytesWritten, fd };
  } finally {
    await handle.close();
  }
}
