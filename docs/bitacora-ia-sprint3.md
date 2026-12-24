# Bitácora de IA · Sprint 3

## Alcance y reglas respetadas

- Se trabaja en la rama independiente `feat/sprint3-structures-and-files` a partir de `main`.
- Todos los cambios son **aditivos**: no se eliminaron funcionalidades ni migraciones previas.
- **Regla 1 de `AGENTS.md` respetada estrictamente:** el asistente **no** escribió la implementación
  de `src/shared/structures/linked-list.ts`, `src/shared/structures/queue.ts` ni
  `src/shared/structures/hash-table.ts`; esas tres estructuras las escribe el estudiante a mano.

## Cambios realizados

- **H3.2 (Pila deshacer/rehacer):**
  - Añadido `src/shared/history-manager.ts` (`UndoRedoManager<T>` sobre `Stack` + atajos globales `Ctrl+Z` y `Ctrl+Y` / `Ctrl+Shift+Z`).
  - Conectado en `clon/resultados.html` (cambios de filtros) y `clon/medico.html` (selección de día, bloque y modalidad) mediante `clon/js/app.js`.
  - Pruebas unitarias en `tests/unit/history-manager.test.ts`.
- **Integración de H3.1, H3.3 y H3.4 en MedNova:**
  - `src/doctors/doctor-history.ts`: historial navegable de especialistas visitados usando `DoublyLinkedList`.
  - `src/appointments/waiting-queue.ts`: sala de espera FIFO usando `Queue` (encola cada cita confirmada y atiende en orden de llegada).
  - `src/doctors/doctor-index.ts`: índice directo `O(1)` por colegiatura (`license`) y `slug` usando `HashTable`.
  - Reemplazados los 9 `it.todo` de Sprint 3 en `tests/unit/structures.test.ts` por pruebas reales (se conservan los `it.todo` de `tests/unit/sort.test.ts` para Sprint 4).
- **H5.2 (Log de operaciones con descriptores y respaldos JSON):**
  - Implementado `src/shared/operation-log.ts` con `open(path, 'a')` de `node:fs/promises`, registro del descriptor `handle.fd`, escritura append-only en JSON Lines (`handle.write`), cierre idempotente (`handle.close`) y `writeJsonBackup`.
  - Conectado en `src/app/server.ts` (apertura al iniciar y cierre ordenado en `SIGINT`/`SIGTERM`), `src/app/create-app.ts` (`POST /api/backups`) y todos los routers de escritura.
  - Pruebas unitarias en `tests/unit/operation-log.test.ts`.
- **H5.3 (Importar y exportar CSV de bloques horarios):**
  - Añadido `src/shared/csv.ts` (parser y serializador CSV propio que conserva números de línea base 1).
  - Añadidos `GET /api/schedule-blocks/export` y `POST /api/schedule-blocks/import` en `src/schedules/` con validación Zod (`ScheduleCsvRowInput`) y SQL parametrizado en lotes de 200 filas.
  - Integrado en el panel plegable de `clon/medico.html` + archivo de ejemplo `docs/ejemplo-bloques.csv`.
  - Pruebas unitarias en `tests/unit/csv.test.ts` y prueba de integración de 1.000 filas con reporte de errores línea por línea en `tests/integration/schedules-csv.api.test.ts`.
- **Bonus H3.5 (Medición de memoria):**
  - Creada la guía y plantilla de resultados en `docs/memoria.md`.

- **Estructuras de datos (H3.1, H3.3, H3.4):**
  - `src/shared/structures/linked-list.ts`: `DoublyLinkedList<T>` con punteros `#head`, `#tail` y reconexión bidireccional en `removeAt`.
  - `src/shared/structures/queue.ts`: `Queue<T>` FIFO con nodos enlazados (`enqueue` y `dequeue` en `O(1)`).
  - `src/shared/structures/hash-table.ts`: `HashTable<V>` con hash DJB2, encadenamiento por cubetas y *rehash* automático al superar el factor de carga `0.75`.
  - Todas las pruebas de `tests/unit/structures.test.ts` (incluyendo 100.000 elementos en `Queue` y 10.000 claves en `HashTable`) pasan en verde.

## Pendiente antes de la defensa

1. Abrir Docker Desktop, levantar PostgreSQL (`docker compose up -d --wait`) y correr `npm run test:integration` y `npm run test:e2e`.
2. (Bonus H3.5) Tomar las capturas en Chrome DevTools → Memory y completar la tabla en `docs/memoria.md`.
3. Grabar el video de 2 minutos mostrando las estructuras funcionando en MedNova y las pruebas en verde.
