# Ingeniería inversa · <Sitio de referencia>

> Historia H1.1. Estudia el sitio con las DevTools del navegador (F12) y documenta al menos
> 10 hallazgos con capturas. Guarda las capturas en `docs/img/`.
>
> Reglas: se recrea la experiencia, no la marca. No descargues sus archivos; no recrees
> pantallas de inicio de sesión ni de pago.

## 1. Estructura (pestaña Elements)

- ¿Qué etiquetas semánticas usa 
("<header>, <main id="main-content">, <section id="intro">, <footer>, encabezados jerárquicos (<h1>, <h2>), enlace de accesibilidad Saltar al contenido principal (<a>) y pestañas accesibles (<ul role="tablist">"). 

¿Cuáles faltan?
("en los bloques analizados falta un <aside> o <article> en la zona principal y abusa de <div> anidados con estilos en línea (style="...") en los modales emergentes inyectados por terceros (como el popup de Amplitude).")

- ¿Cómo está organizado el layout (Flexbox, Grid)?
"((display: flex en la barra superior y filas) combinado con un sistema de columnas responsivo de 12 columnas estilo Bootstrap (container, row, col-lg-12, col-lg-8)")


## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento | Valor |
| --- | --- |
| Color principal rgb(0, 124, 104) |
| Color de fondo | var(--w-color-white) (#FFFFFF, blanco) y texto base rgb(42, 38, 35) (#2A2623)|
| Tipografía de títulos |system-ui, -apple-sy-16px|
| Tipografía de texto |system-ui, -apple-system, |
| Tamaño base del texto |16px (font-weight: 450) |
| Espaciado típico |16px |
| Radio de bordes |999px |

## 3. Red (pestaña Network → Fetch/XHR)

-¿Qué peticiones hace al cargar? ¿A qué URL?
  - Con la caché deshabilitada, la portada dispara alrededor de 138 peticiones (3.1 MB transferidos / 10.6 MB en recursos). Gran parte de las llamadas `Fetch/XHR` iniciales corresponden a servicios de terceros y telemetría: banner de cookies OneTrust (`es.json`, `otCenterRounded.json`), rastreo de errores en Sentry (`envelope/?sentry_key=...`), analítica de Amplitude (`gs.eu.amplitude.com`) y publicidad de Google (`https://ad.doubleclick.net/ccm/s/collect?...` con respuesta `204 No Content`).
  - Al consultar un especialista, la API propia de Doctoralia realiza peticiones `GET` a `https://www.doctoralia.es/api/v3/availability/doctors/{id}/.../daily-availability?start=2026-11-30...&end=2027-01-29...` (`200 OK`) y a `data?filters[entity_type]...`, devolviendo la cabecera `Cache-Control: no-cache, private` para evitar mostrar horarios desactualizados.

- ¿Qué formato tienen los datos (JSON)?
  Devuelve objetos JSON estructurados. Por ejemplo, el endpoint `daily-availability` retorna una lista `_items` indicando la disponibilidad diaria del médico:

  ```json
  {
    "_items": [
      { "date": "2026-11-30", "has_availability": false },
      { "date": "2026-12-01", "has_availability": true },
      { "date": "2026-12-02", "has_availability": true },
      { "date": "2026-12-03", "has_availability": true },
      { "date": "2026-12-05", "has_availability": false }
    ]
  }
- ¿Qué pasa en la red cuando filtras o buscas?
En la portada, los lugares sugeridos (suggested-places) y los accesos principales a especialidades ya vienen precargados en el HTML inicial, por lo que no siempre dispara peticiones nuevas al empezar a escribir.

## 4. Estado (pestaña Application)

-¿Qué guarda en la URL (parámetros)?
  Guarda el estado de selección y filtros en el fragmento y parámetros de la URL (por ejemplo, `#address-id=112876&is-online-only=false&filters[specializations]...`) para mantener el consultorio y la especialidad elegida al recargar o compartir el enlace.

-¿Qué guarda en cookies y localStorage?
  - localStorage: persiste preferencias del calendario (`calendar_new_patient_filter: true`, `calendar_insurance_filter: "no_insurance"`), control de banners (`banner.wasFullPageBannerDisplayed`, `banner.rules.viewsPerCooldown`), confirmación del aviso legal (`dp-cookie-info`, `dp-cookie-info-first-seen-url`) y un identificador de sesión analítica (`dd_page_group_views`).
  - Cookies: sidts-CjYBnJZzamaON0Qr68GojLrZLnhIeqQb9lM8fCxuRqIiotqGjYXLV_OJn12Qo2-n5d3_1B_pP6MQAA

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

Auditoría ejecutada en modo Mobile sobre `https://www.doctoralia.es/`

| Métrica | Sitio original | Mi versión |
| 96| 100 | 100 | 100
| Rendimiento | 44 | 96|
| Accesibilidad | 92 | 100 |
| Buenas prácticas | 100 |100 |
| SEO | 92 |100 |

Métricas clave de rendimiento del sitio original:
- First Contentful Paint (FCP): **3.5 s**
- Largest Contentful Paint (LCP): **3.5 s**
- Total Blocking Time (TBT): **8,570 ms**
- Speed Index: **17.0 s**
- Cumulative Layout Shift (CLS): **0**

![Auditoría Lighthouse de Doctoralia](img/05-lighthouse-antes.png)

## 7. Tres mejoras que hice en mi versión (H1.3)
## 7. Tres mejoras que hice en mi versión (H1.3)

1. Eliminación del bloqueo de JavaScript y rastreadores: se construyó la interfaz en HTML, CSS y JavaScript puro sin librerías externas, popups emergentes ni telemetría, subiendo Rendimiento de `44` a `96` en móvil.
2. Arquitectura ligera de activos locales: se reemplazaron las ~152 peticiones externas de la portada original por archivos locales mínimos e íconos SVG embebidos (incluyendo `favicon` en línea), manteniendo **Buenas prácticas en `100`** sin errores `404`.
3. Accesibilidad perfecta (`100` vs. `92`): se eliminaron los atributos ARIA prohibidos en las calificaciones por estrellas (usando `aria-hidden="true"` para lo visual y `.sr-only` para lectores de pantalla), se añadieron etiquetas `<label>` vinculadas en todos los filtros y se garantizó contraste AA/AAA sobre el tema oscuro (`#080B17`, `#8B00FF`, `#C084FC`).
