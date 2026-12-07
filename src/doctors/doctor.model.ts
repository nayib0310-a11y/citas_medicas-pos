import { z } from 'zod';
export const DoctorInput = z.object({ slug: z.string().trim().min(1).max(100), fullName: z.string().trim().min(1).max(120), license: z.string().trim().min(1).max(40), officeId: z.number().int().positive() });
export type DoctorInput = z.infer<typeof DoctorInput>;
export type Doctor = {
  id: number;
  slug: string;
  fullName: string;
  license: string;
  officeId: number;
  zone: string;
  officeName: string;
  address: string;
  yearsExperience: number;
  specialties: string[];
};
