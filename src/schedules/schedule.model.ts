import { z } from 'zod';
export const ScheduleBlockInput = z.object({ doctorId: z.number().int().positive(), startsAt: z.iso.datetime(), endsAt: z.iso.datetime() });
export type ScheduleBlockInput = z.infer<typeof ScheduleBlockInput>;
export type ScheduleBlock = { id: number; doctorId: number; startsAt: string; endsAt: string };
