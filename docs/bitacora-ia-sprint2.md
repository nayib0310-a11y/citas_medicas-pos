# Bitácora de IA · Sprint 2

## Alcance y preservación

Se trabaja desde el commit `7b904d0` que etiqueta `v0.1.0`.
Los cambios son aditivos: se conserva `001_init.sql`, `src/tasks/` y la estructura de las tres
pantallas originales de MedNova. La entrega se organiza en ramas encadenadas por historia para
mantener un PR independiente por cambio.

## Cambios

- Añadida la migración `002_medical_appointments.sql` con siete tablas, relación muchos a muchos y restricciones.
- Añadida la migración `003_appointment_modality.sql` para guardar si la cita es presencial u online, sin modificar migraciones previas.
- Añadidos modelos Zod y repositorios con SQL parametrizado para especialidades, médicos, pacientes, agenda, disponibilidad y citas.
- Añadidos `*.api.ts` y `*.view.ts` a las seis funcionalidades; las pantallas MedNova consumen esos adaptadores por funcionalidad.
- Añadida la API CRUD de citas (`GET`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id`).
- Vite usa `clon/` como raíz de desarrollo y build. `npm run dev` presenta MedNova, no la pantalla de ejemplo de la plantilla.
- Las pantallas conservadas consultan médicos, especialidades y bloques disponibles por la API. Búsqueda y filtros usan datos de PostgreSQL.
- Los selectores cargan opciones de respaldo de MedNova antes de consultar la API, para que no queden vacíos si la web se abre con un servidor estático.
- En el perfil del médico se reserva con nombre, correo y teléfono. La reserva crea un paciente, guarda la cita y muestra el código de confirmación.
- El selector de modalidad se completa según las modalidades del médico y persiste en la cita. La creación de paciente reutiliza el registro existente cuando coincide el correo, para evitar errores al reservar de nuevo.
- La API convierte una doble reserva del mismo bloque en HTTP 409 y las referencias a paciente/bloque inexistentes en HTTP 400.
- La vista de reserva vive en `src/appointments/appointment.view.ts`; utiliza `appointment.api.ts` para persistir citas.
- La semilla es aditiva e idempotente: conserva registros y completa 10.000 tareas, 100 médicos, 10.000 pacientes y 10.000 bloques. Ya se ejecutó en la base local; preservó las 9.988 tareas que había y agregó las 12 faltantes.
- El PRD incluye el diagrama ER y la arquitectura documenta la web integrada. `src/app/web/` conserva el ejemplo de tareas, fuera de la web entregable.
- DEBUG queda condicionado a `NODE_ENV !== 'production'`.

## Verificación

- `npm run check`: lint, typecheck y pruebas unitarias pasan (20 pruebas; 16 marcadas `todo`). Se corrigió un nombre de paciente que quedó sin uso en el adaptador de reserva.
- `npm run build`: genera MedNova en `dist/web` sin advertencias de scripts no empaquetados.
- `npm run test:integration`: pasan 12 pruebas contra PostgreSQL local.
- `npm run migrate` aplicó `002_medical_appointments.sql` y `003_appointment_modality.sql` a PostgreSQL local.
- Verificación manual en navegador: portada, filtros Cardiología/Chacao y Psicología/Altamira, perfil médico, disponibilidad, selector de modalidad y estado inicial del botón de reserva. No se envió una cita de prueba.

## Pendiente antes de cerrar Sprint 2

- Publicar los PR por historias y crear el release `v0.2.0` desde el último cambio revisado.
- Adjuntar el enlace del video de dos minutos, que aportará el estudiante.

## Ramas por historia

1. `codex/sprint2-h10-1-er` — H10.1, diagrama entidad-relación.
2. `codex/sprint2-h10-2-migration` — H10.2, migraciones y restricciones.
3. `codex/sprint2-h10-3-seed` — H10.3, semilla aditiva de 10.000 registros.
4. `codex/sprint2-h2-4-types` — H2.4, modelos y tipos de funcionalidad.
5. `codex/sprint2-h2-1-architecture` — H2.1, estructura por funcionalidad e integración de MedNova.
6. `codex/sprint2-h5-1-appointments-api` — H5.1, CRUD de citas y pruebas de API.
7. `codex/sprint2-h2-2-debug` — H2.2, DEBUG solo en desarrollo.
8. `codex/sprint2-h2-3-build` — H2.3, build de producción.

## Explicación breve para la defensa

`doctor_specialties` implementa la relación muchos a muchos con una clave primaria compuesta.
Las citas referencian un bloque horario y un índice único parcial impide dos reservas confirmadas
para el mismo bloque. El repositorio mantiene SQL separado de las rutas y parametriza valores para
evitar inyección. Zod valida el cuerpo HTTP antes de persistir.
