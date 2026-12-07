import { appointmentApi } from './appointment.api.ts';
import type { Appointment } from './appointment.model.ts';
import type { Patient, PatientInput } from '../patients/patient.model.ts';

export type BookingSelection = {
  blockId: number;
  startsAt: string;
  doctorName: string;
  specialty: string;
};

export function startAppointmentView({
  getSelection,
  afterBooking,
  readPatient,
  createPatient,
}: {
  getSelection: () => BookingSelection | null;
  afterBooking: (appointment: Appointment, patientName: string, reason: string) => Promise<void>;
  readPatient: (form: HTMLFormElement) => PatientInput;
  createPatient: (input: PatientInput) => Promise<Patient>;
}): void {
  const form = document.querySelector<HTMLFormElement>('#booking-form');
  const message = document.querySelector<HTMLElement>('#confirmation-area');
  const submitButton = document.querySelector<HTMLButtonElement>('#confirm-booking-btn');
  if (!form || !message || !submitButton) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const selection = getSelection();
    if (!selection) return;

    const patientInput = readPatient(form);
    const reason = form.querySelector<HTMLTextAreaElement>('#paciente-motivo')?.value.trim() ?? '';
    const modality = form.querySelector<HTMLSelectElement>('#booking-modalidad')?.value;
    submitButton.disabled = true;
    message.textContent = 'Guardando la cita…';

    try {
      const patient = await createPatient(patientInput);
      const appointment = await appointmentApi.create({ patientId: patient.id, blockId: selection.blockId, ...(reason ? { reason } : {}), ...(modality === 'online' || modality === 'presencial' ? { modality } : {}) });
      await afterBooking(appointment, patient.fullName, reason);
      form.reset();
    } catch (error) {
      message.textContent = error instanceof Error ? error.message : 'No se pudo guardar la cita. Intenta con otro bloque.';
      submitButton.disabled = false;
    }
  });
}
