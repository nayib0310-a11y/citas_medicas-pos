import { request } from '../shared/http-client.ts';
import type { ScheduleBlock, ScheduleBlockInput } from './schedule.model.ts';

export const scheduleApi = {
  list: (doctorId: number) => request<ScheduleBlock[]>(`/schedule-blocks?doctorId=${doctorId}`),
  create: (input: ScheduleBlockInput) => request<ScheduleBlock>('/schedule-blocks', { method: 'POST', body: JSON.stringify(input) }),
};
