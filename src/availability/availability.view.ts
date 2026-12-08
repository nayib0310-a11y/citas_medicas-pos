import type { AvailableBlock } from './availability.model.ts';

const TIME_ZONE = 'America/Caracas';

export function dayKey(block: AvailableBlock): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(block.startsAt));
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function dayLabel(date: Date): string {
  return new Intl.DateTimeFormat('es-VE', { timeZone: TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short' }).format(date).replace('.', '');
}

export function timeLabel(date: Date): string {
  return new Intl.DateTimeFormat('es-VE', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
}

export function dateAtNoon(day: string): Date {
  return new Date(`${day}T16:00:00.000Z`);
}

export function groupBlocksByDay(blocks: AvailableBlock[]): Map<string, AvailableBlock[]> {
  const grouped = new Map<string, AvailableBlock[]>();
  for (const block of blocks) {
    const key = dayKey(block);
    const values = grouped.get(key) ?? [];
    values.push(block);
    grouped.set(key, values);
  }
  return grouped;
}
