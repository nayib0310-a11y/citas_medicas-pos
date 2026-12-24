import { request } from '../shared/http-client.ts';
import type { ScheduleBlock, ScheduleBlockInput, ScheduleCsvImportResult } from './schedule.model.ts';

export const scheduleApi = {
  list: (doctorId: number) => request<ScheduleBlock[]>(`/schedule-blocks?doctorId=${doctorId}`),
  create: (input: ScheduleBlockInput) => request<ScheduleBlock>('/schedule-blocks', { method: 'POST', body: JSON.stringify(input) }),
  exportCsvUrl: (doctorId?: number) => (doctorId ? `/api/schedule-blocks/export?doctorId=${doctorId}` : '/api/schedule-blocks/export'),
  importCsv: (csv: string) => request<ScheduleCsvImportResult>('/schedule-blocks/import', { method: 'POST', body: JSON.stringify({ csv }) }),
};
