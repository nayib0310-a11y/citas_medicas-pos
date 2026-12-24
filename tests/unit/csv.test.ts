// Pruebas unitarias de H5.3 · Utilidades CSV y validación de filas de bloques horarios.
import { describe, expect, it } from 'vitest';
import { escapeCsvCell, parseCsv, toCsv } from '../../src/shared/csv.ts';
import { ScheduleCsvRowInput } from '../../src/schedules/schedule.model.ts';

describe('CSV utilities (H5.3)', () => {
  it('escapa comas, comillas y saltos de línea al serializar', () => {
    expect(escapeCsvCell('Cardiología')).toBe('Cardiología');
    expect(escapeCsvCell('Caracas, Chacao')).toBe('"Caracas, Chacao"');
    expect(escapeCsvCell('Dra. "Ana"')).toBe('"Dra. ""Ana"""');

    const csv = toCsv(
      ['doctor_id', 'starts_at', 'ends_at'],
      [[1, '2030-01-01T10:00:00.000Z', '2030-01-01T10:30:00.000Z']],
    );
    expect(csv).toBe('doctor_id,starts_at,ends_at\n1,2030-01-01T10:00:00.000Z,2030-01-01T10:30:00.000Z\n');
  });

  it('parsea CSV con CRLF, BOM y conserva el número de línea real', () => {
    const raw = '\uFEFFdoctor_id,starts_at,ends_at\r\n1,2030-01-01T10:00:00Z,2030-01-01T10:30:00Z\r\n\r\n2,2030-01-01T11:00:00Z,2030-01-01T11:30:00Z\r\n';
    const parsed = parseCsv(raw);
    expect(parsed.headers).toEqual(['doctor_id', 'starts_at', 'ends_at']);
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[0]!.line).toBe(2);
    expect(parsed.rows[1]!.line).toBe(4);
  });

  it('valida 1.000 filas de bloques horarios y rechaza rangos inválidos', () => {
    const baseMs = Date.parse('2031-01-01T08:00:00.000Z');
    const lines = ['doctor_id,starts_at,ends_at'];
    for (let i = 0; i < 1000; i++) {
      const start = new Date(baseMs + i * 30 * 60_000).toISOString();
      const end = new Date(baseMs + (i + 1) * 30 * 60_000).toISOString();
      lines.push(`1,${start},${end}`);
    }
    const parsed = parseCsv(lines.join('\n'));
    expect(parsed.rows).toHaveLength(1000);
    for (const row of parsed.rows) {
      const check = ScheduleCsvRowInput.safeParse({
        doctorId: row.cells[0],
        startsAt: row.cells[1],
        endsAt: row.cells[2],
      });
      expect(check.success).toBe(true);
    }

    const inverted = ScheduleCsvRowInput.safeParse({
      doctorId: '1',
      startsAt: '2031-01-01T10:30:00.000Z',
      endsAt: '2031-01-01T10:00:00.000Z',
    });
    expect(inverted.success).toBe(false);
  });
});
