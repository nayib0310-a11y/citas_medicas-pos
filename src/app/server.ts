// Punto de entrada del servidor.
// Node.js ejecuta este archivo TypeScript directamente (borra los tipos al cargar),
// por eso no hace falta compilar el backend.
import path from 'node:path';
import { loadConfig } from '../shared/config.ts';
import { createPool } from '../shared/db.ts';
import { createApp } from './create-app.ts';
import { logger } from '../shared/logger.ts';
import { openOperationLog } from '../shared/operation-log.ts';

const config = loadConfig();
const pool = createPool(config.databaseUrl);
const operationLog = await openOperationLog(path.resolve('data/operaciones.log'));
const app = createApp({ pool, operationLog });

const server = app.listen(config.port, () => {
  logger.info(`API escuchando en http://localhost:${config.port}`);
});

// ── Unidad 4: manejo de señales ────────────────────────────────────────────────
// Ctrl+C en la terminal envía SIGINT. Docker y los servidores en la nube envían
// SIGTERM antes de apagar el contenedor. Si no las atendemos, el proceso muere
// a mitad de una petición y se pueden perder datos.
let closing = false;

function shutdown(signal: NodeJS.Signals): void {
  if (closing) return;
  closing = true;
  logger.info(`Recibida ${signal}: cerrando de forma ordenada…`);

  server.close(async (error) => {
    try {
      await operationLog.close();
      await pool.end();
      logger.info('Cierre limpio: conexiones, descriptor de log y servidor cerrados.');
      process.exit(error ? 1 : 0);
    } catch (closeError) {
      logger.error('Error al cerrar recursos durante el apagado', closeError);
      process.exit(1);
    }
  });

  // Si algo se queda colgado, salimos a la fuerza a los 10 segundos.
  setTimeout(() => {
    logger.error('El cierre tardó demasiado; forzando la salida.');
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
