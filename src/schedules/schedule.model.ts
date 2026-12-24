import { z } from 'zod';
export const ScheduleBlockInput = z.object({ doctorId: z.number().int().positive(), startsAt: z.iso.datetime(), endsAt: z.iso.datetime() });
export type ScheduleBlockInput = z.infer<typeof ScheduleBlockInput>;
export type ScheduleBlock = { id: number; doctorId: number; startsAt: string; endsAt: string };

export const ScheduleCsvRowInput = z
  .object({
    doctorId: z.coerce.number().int().positive(),
    startsAt: z.iso.datetime(),
    endsAt: z.iso.datetime(),
  })
  .refine((data) => Date.parse(data.endsAt) > Date.parse(data.startsAt), {
    message: 'ends_at debe ser posterior a starts_at',
    path: ['endsAt'],
  });

export const ScheduleCsvImportBody = z.object({
  csv: z.string().min(1, 'El contenido CSV no puede estar vacío'),
});

export type ScheduleCsvError = {
  line: number;
  message: string;
  raw: string;
};

export type ScheduleCsvImportResult = {
  totalRows: number;
  imported: number;
  errors: ScheduleCsvError[];
};
