import { request } from '../shared/http-client.ts';
import type { Specialty } from './specialty.model.ts';

export const specialtyApi = {
  list: () => request<Specialty[]>('/specialties'),
};
