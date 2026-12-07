import { z } from 'zod';

export const AppointmentInput = z.object({
  patientId: z.number().int().positive(),
  blockId: z.number().int().positive(),
  reason: z.string().trim().max(500).optional(),
  modality: z.enum(['presencial', 'online']).optional(),
});
export const AppointmentUpdate = z.object({
  status: z.enum(['confirmed', 'cancelled', 'completed']),
  reason: z.string().trim().max(500).optional(),
  modality: z.enum(['presencial', 'online']).optional(),
});
export type AppointmentInput = z.infer<typeof AppointmentInput>;
export type AppointmentUpdate = z.infer<typeof AppointmentUpdate>;
export type Appointment = {
  id: number; confirmationCode: string; patientId: number; blockId: number;
  status: 'confirmed' | 'cancelled' | 'completed'; reason: string | null; createdAt: string;
  modality: 'presencial' | 'online';
};
