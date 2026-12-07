import { request } from '../shared/http-client.ts';
import type { Doctor } from './doctor.model.ts';

export const doctorApi = {
  list: () => request<Doctor[]>('/doctors'),
};
