# Borrador — Encuentro 2: Revisiones y Retrospectivas (16 de diciembre · SJO)

**Proyecto:** Sa Festa (Festes i tradicions de Mallorca) — Grupo 8 (ESDIB + 1.º ASIX SJO)  
**Fecha:** 16 de diciembre · 16:15–19:30 h · Col·legi Sant Josep Obrer

---

## Parte 1 — Sprint Review (Revisión del producto entregado)

### Producto entregado hasta el 16 de diciembre
* **Identidad visual y diseño (ESDIB):** línea gráfica completa en Figma, logotipos (`Safesta_letras.png`, `Safesta_siurell.png`), paleta corporativa (`#f8f6ed`, `#275c35`, `#b92318`), tipografías *Fraunces* e *Inter*, maquetación HTML y hoja de estilos *mobile-first* (`Estilos.css`).
* **Base de datos (SJO):**
  * Diseño conceptual (E-R), lógico (3FN), integridad referencial y modelo físico validado con la plantilla de GBD (`docs/base-de-datos/Diseno_BD_SaFesta_GBD_SJO.docx`), simplificado tras revisión con el tutor a **5 entidades → 8 tablas** (integrando estado y fechas en `Fiestas`, eliminando `Ediciones`).
  * Implementación en **MongoDB** (`database/`): 4 colecciones (`fiestas`, `tipos`, `municipios`, `usuarios`), validadores `$jsonSchema`, índices (`unique`, `multikey`, `text`, `2dsphere`) y carga real de **23 fiestas, 6 tipos, 14 municipios y 35 ubicaciones**.
* **Aplicación web dinámica desplegada en Azure:**
  * Backend Node.js + Express conectado a MongoDB con API REST (`/api/fiestas`, `/api/fiestas/:slug`, `/api/municipios`, `/api/tipos`, `/api/mapa`, `/api/health`).
  * Página maestra dinámica (`/festes`) con buscador y filtros por municipio, tipo, estado y ordenación.
  * Página detalle dinámica (`/festes/:slug`) con información práctica, mapa interactivo Leaflet + OpenStreetMap, enlace a Google Maps y fiestas relacionadas.
  * Vistas de Mapa (`/mapa`), Sobre Sa Festa (`/sobre-sa-festa`) y Contacte (`/contacte`), responsive *mobile-first* con breakpoints `768px` y `1024px`.
* **Gestión Scrum:** repositorio GitHub organizado (`Noe234-coder/ESDIB_SJO_G8`) y tablero Kanban oficial (`Noe234-coder/projects/3`) con hitos por sprint, prioridades y responsables.

### Mejoras previstas para el Sprint 5
* Implementar autenticación de usuarios (`/inicia-sessio`, `/crea-un-compte`) y guardado de fiestas favoritas (`usuarios.fiestas_guardadas` en MongoDB).
* Completar y asignar nominalmente las páginas estáticas restantes (Inicio, Créditos de imágenes, Privacidad, Condiciones de uso) asegurando mínimo 1 página estática por integrante.
* Añadir vista de Calendario (`/calendari`) consultando `fecha_inicio` y `estado` en MongoDB.

---

## Parte 2 — Sprint Retrospective (Forma de trabajar)

### Qué ha funcionado bien
* Identidad visual muy cuidada y coherente por parte de ESDIB (`Estilos.css` limpio y *mobile-first*).
* Consolidación de la base de datos (GBD → MongoDB) y puesta en marcha rápida del repositorio y Kanban.
* Revisión directa con el tutor que permitió simplificar el alcance eliminando `Ediciones`.

### Problemas encontrados
* Arranque tardío del repositorio GitHub y del tablero Kanban (estuvieron vacíos hasta inicio del Sprint 4).
* Desequilibrio en el reparto y ritmo de trabajo entre integrantes, y desalineación inicial entre el prototipo visual de ESDIB y el backend de SJO.
* Pequeños errores de enlaces y nombres de archivos al subir HTML estáticos por separado.

### Acciones de mejora acordadas
* Trabajar siempre desde las Issues del Kanban oficial, asignando **responsable y fecha límite** a cada tarea antes de cerrar cada reunión semanal.
* Hacer commits frecuentes y revisar los enlaces/rutas antes de subir cambios a `main`.
* Cerrar hoy el reparto exacto de páginas estáticas (1 por integrante) y fijar horario fijo de revisión semanal tras Navidad.

---

## Parte 3 — Sprint Planning (Sprint 5: 11–22 dic y cierre hacia el 18 ene)

| Issue | Tarea | Prioridad | Estado / Responsable |
| :---: | :--- | :---: | :--- |
| `#5` | Cerrar reparto nominal de páginas estáticas (1 por integrante) | P0 | *Asignar hoy en reunión* |
| `#9` | Autenticación de usuarios y botón *"Desa la festa"* en MongoDB | P1 | *Asignar equipo SJO* |
| `#10` | Completar vista `/calendari` y pulir `/mapa` | P1 | *Asignar equipo SJO* |
| `#11` | Páginas estáticas (Inicio, Créditos, Privacidad, Condiciones) | P1 | *Asignar ESDIB + SJO* |
| `#12` | Revisión responsive final y accesibilidad (Sprint 6) | P1 | *Todo el equipo* |
| `#13` | Pruebas integrales y entrega definitiva (18 ene) | P0 | *Todo el equipo* |

---

## Guion de la presentación (5 minutos exactos)

1. **Presentación del proyecto (45 s):** Qué es *Sa Festa* (reunir festes i tradicions dels pobles de Mallorca en un solo sitio claro e independiente) y quién forma el Grupo 8 (ESDIB + SJO).
2. **Demo en directo en Azure (2 min):**
   * Abrir `/festes` en escritorio y reducir ventana / modo móvil (F12) para demostrar el **responsive design mobile-first**.
   * Filtrar por municipio (ej. *Sóller* o *sa Pobla*) o tipo (*Foguerons i dimonis*) y abrir una ficha detalle (ej. `/festes/es-firo-soller`) mostrando los datos cargados desde MongoDB + mapa interactivo + fiestas relacionadas.
   * Enseñar `/api/health` (o `/mapa`) en 10 segundos para demostrar que corre sobre **MongoDB** y el diseño de **5 entidades → 4 colecciones**.
3. **Cumplimiento de requisitos y logros por sprint (1 min):** Diseño GBD entregado y adaptado tras revisión con tutor, MongoDB con 23 fiestas reales y validadores `$jsonSchema`, CSS *mobile-first* de ESDIB integrado, tablero Kanban activo.
4. **Retrospectiva honesta y próximos pasos (1 min 15 s):** Reconocer el arranque lento en GitHub/reparto de tareas, explicar cómo se corrigió montando el Kanban y simplificando alcance, y detallar el Sprint 5 (cuentas/favoritos, páginas estáticas por integrante y entrega del 18 de enero).
