import { z } from 'zod';
export const AvailabilityQuery = z.object({ doctorId: z.coerce.number().int().positive(), from: z.iso.datetime() });
export type AvailabilityQuery = z.infer<typeof AvailabilityQuery>;
export type AvailableBlock = { id: number; doctorId: number; startsAt: string; endsAt: string };
