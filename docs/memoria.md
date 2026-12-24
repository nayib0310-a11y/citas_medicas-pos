# Medición de memoria · Bonus H3.5 (Sprint 3)

> Guía y registro de evidencia para medir el uso de memoria con **Chrome DevTools → Memory**
> antes y después de cargar 10.000 registros en las estructuras de datos de MedNova.

## Cómo tomar las capturas

1. Inicia la aplicación con `npm run dev` y abre `http://localhost:5173/resultados.html` en Chrome.
2. Abre **DevTools** (`F12`) → pestaña **Memory** → selecciona **Heap snapshot**.
3. Pulsa **Collect garbage** (ícono de papelera) y toma el **Snapshot 1 (Antes)**.
4. En la consola de DevTools (o desde la prueba de carga con 10.000 registros en `HashTable` / `Queue` / `DoublyLinkedList`), crea y conserva en memoria 10.000 registros (por ejemplo `window.__prueba10k = ...`).
5. Toma el **Snapshot 2 (Después de cargar 10.000 registros)** y compara el tamaño del *JS Heap* y la vista **Comparison**.
6. Libera la referencia (`delete window.__prueba10k`), vuelve a pulsar **Collect garbage** y toma el **Snapshot 3 (Después de liberar)** para observar el efecto del recolector de basura.

## Resultados medidos

| Momento | Tamaño del Heap (MB) | Objetos retenidos principales | Captura |
| --- | --- | --- | --- |
| Antes de cargar 10.000 registros | _(completar)_ | DOM base + catálogo inicial | `docs/img/memoria-antes.png` |
| Después de cargar 10.000 registros | _(completar)_ | Nodos / cubetas (`HashTable`, `Queue`, `DoublyLinkedList`) y cadenas | `docs/img/memoria-despues.png` |
| Después de soltar referencias + GC | _(completar)_ | Vuelve cerca de la línea base | `docs/img/memoria-gc.png` |

## Qué ocupa memoria y cómo la libera el recolector de basura

_(Completa este párrafo con tus cifras reales tras tomar las capturas.)_

Al cargar 10.000 registros en las estructuras dinámicas propias, la memoria del *heap* de V8 crece
principalmente por tres factores: los objetos de cada registro (cadenas de texto como nombres,
códigos y fechas), los nodos o cubetas auxiliares que enlazan los elementos (`next`/`prev` en
`DoublyLinkedList` y `Queue`, o el arreglo de cubetas y pares `[clave, valor]` en `HashTable`) y
el metadato interno del motor. Cuando una referencia deja de ser alcanzable desde las raíces
(por ejemplo al hacer `pop()`, `dequeue()`, `removeAt()`, `delete()` o soltar la estructura), el
recolector de basura de V8 (*mark-and-sweep* / generacional) detecta que esos nodos ya no tienen
caminos activos desde la raíz y reclama automáticamente sus bloques de memoria en el siguiente ciclo
de recolección.
