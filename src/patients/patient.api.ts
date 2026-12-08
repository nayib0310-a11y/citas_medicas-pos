import { request } from '../shared/http-client.ts';
import type { Patient, PatientInput } from './patient.model.ts';

export const patientApi = {
  create: (input: PatientInput) => request<Patient>('/patients', { method: 'POST', body: JSON.stringify(input) }),
};
