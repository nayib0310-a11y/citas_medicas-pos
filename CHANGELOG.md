# Changelog

Todos los cambios importantes de este proyecto. Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y versiones con [Versionado Semántico](https://semver.org/lang/es/).

## [Sin publicar]

## [0.3.0] - 2026-12-24

### Agregado

- **H3.1:** Lista doblemente enlazada (`DoublyLinkedList`) en `src/shared/structures/linked-list.ts` e historial navegable de especialistas visitados en MedNova.
- **H3.2:** Deshacer y rehacer (`Ctrl+Z` y `Ctrl+Y`) usando `Stack` en los filtros de `resultados.html` y la selección de día/bloque/modalidad en `medico.html`.
- **H3.3:** Cola FIFO `O(1)` (`Queue`) en `src/shared/structures/queue.ts` y sala de espera de turnos en `medico.html`.
- **H3.4:** Tabla hash propia (`HashTable`) con encadenamiento y *rehash* en `src/shared/structures/hash-table.ts`, probada con 10.000 claves e integrada para búsqueda `O(1)` por colegiatura/slug.
- **H5.2:** Log de operaciones append-only con descriptores de archivo (`open`, `handle.fd`, `handle.write`, `handle.close`) en `src/shared/operation-log.ts`, respaldos JSON (`POST /api/backups`) y cierre ordenado en `src/app/server.ts`.
- **H5.3:** Importación y exportación CSV de bloques horarios (`doctor_id,starts_at,ends_at`) con reporte de errores línea por línea y soporte para 1.000+ filas.
- **Bonus H3.5:** Guía y plantilla de medición de memoria con Chrome DevTools en `docs/memoria.md`.
- Reemplazados todos los `it.todo` de Sprint 3 en `tests/unit/structures.test.ts` por pruebas reales.

### Base inicial

- Proyecto creado desde la plantilla del curso.
