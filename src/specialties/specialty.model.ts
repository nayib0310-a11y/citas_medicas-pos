import { z } from 'zod';
export const SpecialtyInput = z.object({ name: z.string().trim().min(1).max(80) });
export type SpecialtyInput = z.infer<typeof SpecialtyInput>;
export type Specialty = { id: number; name: string };
