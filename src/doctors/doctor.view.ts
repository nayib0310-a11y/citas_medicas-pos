import type { Doctor } from './doctor.model.ts';

export function doctorInitials(name: string): string {
  return name.replace(/^(Dra?\.|Lic\.)\s*/i, '').split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase();
}

export function doctorHeading(doctor: Doctor): string {
  return doctor.fullName;
}
