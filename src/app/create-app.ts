// Arma la aplicación Express: conecta las rutas de cada funcionalidad del producto.
// Recibe sus dependencias (el pool de la base de datos) en lugar de crearlas: así las
// pruebas de integración pueden pasar la base de pruebas.
import { existsSync } from 'node:fs';
import path from 'node:path';
import express, { type ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import type { Pool } from '../shared/db.ts';
import { logger } from '../shared/logger.ts';
import { writeJsonBackup, type OperationLog } from '../shared/operation-log.ts';
import { createTaskRepository } from '../tasks/task.repository.ts';
import { createTaskRouter } from '../tasks/task.routes.ts';
import { createAppointmentRepository } from '../appointments/appointment.repository.ts';
import { createAppointmentRouter } from '../appointments/appointment.routes.ts';
import { createSpecialtyRepository } from '../specialties/specialty.repository.ts';
import { createSpecialtyRouter } from '../specialties/specialty.routes.ts';
import { createDoctorRepository } from '../doctors/doctor.repository.ts';
import { createDoctorRouter } from '../doctors/doctor.routes.ts';
import { createPatientRepository } from '../patients/patient.repository.ts';
import { createPatientRouter } from '../patients/patient.routes.ts';
import { createScheduleRepository } from '../schedules/schedule.repository.ts';
import { createScheduleRouter } from '../schedules/schedule.routes.ts';
import { createAvailabilityRepository } from '../availability/availability.repository.ts';
import { createAvailabilityRouter } from '../availability/availability.routes.ts';

const webDist = path.resolve(import.meta.dirname, '../../dist/web');

function isPostgresError(error: unknown): error is Error & { code: string } {
  return error instanceof Error && 'code' in error && typeof error.code === 'string';
}

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({ error: 'Datos no válidos', issues: error.issues });
    return;
  }
  if (isPostgresError(error) && error.code === '23505') {
    res.status(409).json({ error: 'El bloque o dato único ya existe. Actualiza la disponibilidad y vuelve a intentarlo.' });
    return;
  }
  if (isPostgresError(error) && error.code === '23503') {
    res.status(400).json({ error: 'La operación referencia un registro inexistente.' });
    return;
  }
  logger.error('Error no controlado', error);
  res.status(500).json({ error: 'Error interno del servidor' });
};

export function createApp({
  pool,
  operationLog,
  backupDir = path.resolve('data'),
}: {
  pool: Pool;
  operationLog?: OperationLog;
  backupDir?: string;
}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '2mb' }));

  app.use((req, _res, next) => {
    logger.debug(`${req.method} ${req.url}`);
    next();
  });

  app.get('/api/health', async (_req, res) => {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  });

  // Historia H5.2: respaldo JSON generado usando descriptor de archivo explícito.
  app.post('/api/backups', async (_req, res) => {
    const specialtyRepo = createSpecialtyRepository(pool);
    const doctorRepo = createDoctorRepository(pool);
    const patientRepo = createPatientRepository(pool);
    const scheduleRepo = createScheduleRepository(pool);
    const appointmentRepo = createAppointmentRepository(pool);

    const [specialties, doctors, patients, scheduleBlocks, appointments] = await Promise.all([
      specialtyRepo.list(),
      doctorRepo.list(),
      patientRepo.list(),
      scheduleRepo.listForExport(),
      appointmentRepo.list(),
    ]);

    const createdAt = new Date().toISOString();
    const safeStamp = createdAt.replace(/[:.]/g, '-');
    const fileName = `backup-${safeStamp}.json`;
    const filePath = path.join(backupDir, fileName);
    const snapshot = { createdAt, specialties, doctors, patients, scheduleBlocks, appointments };
    const written = await writeJsonBackup(filePath, snapshot);

    await operationLog?.write({
      action: 'backup',
      entity: 'system',
      details: { file: fileName, bytes: written.bytes },
    });

    res.status(201).json({
      file: fileName,
      bytes: written.bytes,
      createdAt,
      counts: {
        specialties: specialties.length,
        doctors: doctors.length,
        patients: patients.length,
        scheduleBlocks: scheduleBlocks.length,
        appointments: appointments.length,
      },
    });
  });

  // Una línea por funcionalidad. Cuando agregues src/sales, aquí va /api/sales.
  app.use('/api/tasks', createTaskRouter(createTaskRepository(pool), operationLog));
  app.use('/api/appointments', createAppointmentRouter(createAppointmentRepository(pool), operationLog));
  app.use('/api/specialties', createSpecialtyRouter(createSpecialtyRepository(pool), operationLog));
  app.use('/api/doctors', createDoctorRouter(createDoctorRepository(pool), operationLog));
  app.use('/api/patients', createPatientRouter(createPatientRepository(pool), operationLog));
  app.use('/api/schedule-blocks', createScheduleRouter(createScheduleRepository(pool), operationLog));
  app.use('/api/availability', createAvailabilityRouter(createAvailabilityRepository(pool)));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
  });

  // En producción el mismo servidor entrega el frontend ya construido (npm run build).
  if (existsSync(webDist)) {
    app.use(express.static(webDist));
    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.sendFile(path.join(webDist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
