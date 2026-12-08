import { request } from '../shared/http-client.ts';
import type { AvailableBlock } from './availability.model.ts';

export const availabilityApi = {
  list: ({ doctorId, from }: { doctorId: number; from: string }) => {
    const query = new URLSearchParams({ doctorId: String(doctorId), from });
    return request<AvailableBlock[]>(`/availability?${query}`);
  },
};
