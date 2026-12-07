import { request } from '../shared/http-client.ts';
import type { Appointment, AppointmentInput, AppointmentUpdate } from './appointment.model.ts';
export const appointmentApi = {
  list: () => request<Appointment[]>('/appointments'),
  create: (input: AppointmentInput) => request<Appointment>('/appointments', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: AppointmentUpdate) => request<Appointment>(`/appointments/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`/appointments/${id}`, { method: 'DELETE' }),
};
