import express, { Router } from 'express';
import { z } from 'zod';
import { parseCsv, toCsv } from '../shared/csv.ts';
import type { OperationLog } from '../shared/operation-log.ts';
import {
  ScheduleBlockInput,
  ScheduleCsvImportBody,
  ScheduleCsvRowInput,
  type ScheduleCsvError,
  type ScheduleCsvImportResult,
} from './schedule.model.ts';
import type { CsvImportCandidate, ScheduleRepository } from './schedule.repository.ts';

const EXPECTED_HEADERS = ['doctor_id', 'starts_at', 'ends_at'] as const;
const OptionalDoctorId = z.coerce.number().int().positive().optional();

export function createScheduleRouter(repo: ScheduleRepository, operationLog?: OperationLog) {
  const router = Router();
  const csvTextParser = express.text({ type: ['text/csv', 'text/plain'], limit: '2mb' });

  router.get('/', async (req, res) => {
    res.json(await repo.list(z.coerce.number().int().positive().parse(req.query.doctorId)));
  });

  router.get('/export', async (req, res) => {
    const doctorId = req.query.doctorId !== undefined && req.query.doctorId !== ''
      ? OptionalDoctorId.parse(req.query.doctorId)
      : undefined;
    const blocks = await repo.listForExport(doctorId);
    const csv = toCsv(
      EXPECTED_HEADERS,
      blocks.map((block) => [block.doctorId, block.startsAt, block.endsAt]),
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="schedule-blocks.csv"');
    res.send(csv);
  });

  router.post('/import', csvTextParser, async (req, res) => {
    const csvText = typeof req.body === 'string'
      ? req.body
      : ScheduleCsvImportBody.parse(req.body).csv;

    const { headers, rows } = parseCsv(csvText);
    const normalizedHeaders = headers.map((h) => h.toLowerCase());
    if (
      normalizedHeaders.length < 3 ||
      normalizedHeaders[0] !== EXPECTED_HEADERS[0] ||
      normalizedHeaders[1] !== EXPECTED_HEADERS[1] ||
      normalizedHeaders[2] !== EXPECTED_HEADERS[2]
    ) {
      res.status(400).json({
        error: `Cabecera CSV inválida. Se esperaba: ${EXPECTED_HEADERS.join(',')}`,
      });
      return;
    }

    const errors: ScheduleCsvError[] = [];
    const candidates: CsvImportCandidate[] = [];
    const seenInFile = new Set<string>();

    for (const row of rows) {
      if (row.cells.length !== 3) {
        errors.push({
          line: row.line,
          message: `Se esperaban 3 columnas (doctor_id,starts_at,ends_at) y se recibieron ${row.cells.length}`,
          raw: row.raw,
        });
        continue;
      }

      const parsed = ScheduleCsvRowInput.safeParse({
        doctorId: row.cells[0],
        startsAt: row.cells[1],
        endsAt: row.cells[2],
      });
      if (!parsed.success) {
        const message = parsed.error.issues.map((issue) => issue.message).join('; ');
        errors.push({ line: row.line, message, raw: row.raw });
        continue;
      }

      const key = `${parsed.data.doctorId}|${new Date(parsed.data.startsAt).toISOString()}`;
      if (seenInFile.has(key)) {
        errors.push({
          line: row.line,
          message: 'Bloque duplicado dentro del mismo archivo CSV',
          raw: row.raw,
        });
        continue;
      }
      seenInFile.add(key);
      candidates.push({ line: row.line, input: parsed.data, raw: row.raw });
    }

    const batchResult = await repo.importBatch(candidates);
    const allErrors = [...errors, ...batchResult.errors].sort((a, b) => a.line - b.line);
    const response: ScheduleCsvImportResult = {
      totalRows: rows.length,
      imported: batchResult.imported,
      errors: allErrors,
    };

    await operationLog?.write({
      action: 'import_csv',
      entity: 'schedule_blocks',
      details: { totalRows: response.totalRows, imported: response.imported, errorCount: response.errors.length },
    });

    res.status(200).json(response);
  });

  router.post('/', async (req, res) => {
    const created = await repo.create(ScheduleBlockInput.parse(req.body));
    await operationLog?.write({ action: 'create', entity: 'schedule_blocks', id: created.id });
    res.status(201).json(created);
  });

  return router;
}
