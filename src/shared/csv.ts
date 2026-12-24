// Historia H5.3 · Utilidades compartidas para parsear y generar archivos CSV.
// Sin dependencias externas ni reglas de negocio (cumple screaming architecture).

export type ParsedCsvRow = {
  line: number;
  cells: string[];
  raw: string;
};

export type ParsedCsv = {
  headers: string[];
  rows: ParsedCsvRow[];
};

/** Escapa una celda según RFC 4180 si contiene comas, comillas o saltos de línea. */
export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const text = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/** Serializa cabeceras y filas en un texto CSV con salto de línea final. */
export function toCsv(
  headers: readonly string[],
  rows: ReadonlyArray<ReadonlyArray<string | number | boolean | null | undefined>>,
): string {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  return `${lines.join('\n')}\n`;
}

/** Parsea una línea CSV individual respetando campos entre comillas dobles. */
function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

/**
 * Parsea un texto CSV devolviendo cabeceras y filas con su número de línea real (base 1),
 * para poder reportar errores línea por línea.
 */
export function parseCsv(text: string): ParsedCsv {
  const cleaned = text.replace(/^\uFEFF/, '');
  const rawLines = cleaned.split(/\r?\n/);

  let headers: string[] | null = null;
  const rows: ParsedCsvRow[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const raw = rawLines[i]!;
    if (raw.trim() === '') continue;

    if (headers === null) {
      headers = parseCsvLine(raw);
    } else {
      rows.push({
        line: i + 1,
        cells: parseCsvLine(raw),
        raw,
      });
    }
  }

  return { headers: headers ?? [], rows };
}
