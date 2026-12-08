import type { ScheduleBlock } from './schedule.model.ts';

const TIME_ZONE = 'America/Caracas';

function dayKey(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function dayLabel(date: Date): string {
  return new Intl.DateTimeFormat('es-VE', { timeZone: TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short' }).format(date).replace('.', '');
}

function timeLabel(date: Date): string {
  return new Intl.DateTimeFormat('es-VE', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
}

function dateAtNoon(day: string): Date {
  return new Date(`${day}T16:00:00.000Z`);
}

export function scheduleDayButton(day: string, selected: boolean): string {
  return `<button type="button" class="day-tab" data-day="${day}" aria-pressed="${String(selected)}">${dayLabel(dateAtNoon(day))}</button>`;
}

export function scheduleBlockButton(block: ScheduleBlock, selected: boolean): string {
  return `<button type="button" class="slot-btn" data-block="${block.id}" aria-pressed="${String(selected)}">${timeLabel(new Date(block.startsAt))}</button>`;
}

export function scheduleDay(block: ScheduleBlock): string {
  return dayKey(new Date(block.startsAt));
}
