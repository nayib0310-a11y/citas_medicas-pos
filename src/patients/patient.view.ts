import type { PatientInput } from './patient.model.ts';

export function readPatientInput(form: HTMLFormElement): PatientInput {
  return {
    fullName: form.querySelector<HTMLInputElement>('#paciente-nombre')?.value.trim() ?? '',
    email: form.querySelector<HTMLInputElement>('#paciente-email')?.value.trim() ?? '',
    phone: form.querySelector<HTMLInputElement>('#paciente-telefono')?.value.trim() ?? '',
  };
}
