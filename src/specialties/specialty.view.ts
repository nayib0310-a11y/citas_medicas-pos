import type { Specialty } from './specialty.model.ts';

export function fillSpecialtySelect(select: HTMLSelectElement, specialties: Specialty[], defaultLabel: string): void {
  select.replaceChildren(new Option(defaultLabel, ''));
  for (const specialty of specialties) select.add(new Option(specialty.name, specialty.name));
}

export function specialtyCard(specialty: Specialty, doctorCount: number): string {
  const name = specialty.name.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);
  return `<a class="specialty-card" href="resultados.html?especialidad=${encodeURIComponent(specialty.name)}"><span class="specialty-name">${name}</span><span class="specialty-count">${doctorCount} especialista${doctorCount === 1 ? '' : 's'} disponible${doctorCount === 1 ? '' : 's'}</span></a>`;
}
