import { z } from 'zod';
export const PatientInput = z.object({ fullName: z.string().trim().min(1).max(120), email: z.email(), phone: z.string().trim().min(1).max(30) });
export type PatientInput = z.infer<typeof PatientInput>;
export type Patient = { id: number; fullName: string; email: string; phone: string };
