# Sa Festa — Proyecto colaborativo ESDIB · SJO (Grupo 8)

Sitio web responsive dedicado a reunir y difundir las **festes, fires i tradicions dels pobles de Mallorca** (proyecto de carácter cultural y social) desarrollado de forma colaborativa entre alumnado de la **Escola Superior de Disseny de les Illes Balears (ESDIB)** y del CFGS de **Administración de Sistemas Informáticos en Red (1.º ASIX · Col·legi Sant Josep Obrer)**.

## Enlaces del proyecto

| Recurso | Enlace |
| :--- | :--- |
| **Diseño en Figma (ESDIB)** | [Sa Festa en Figma](https://www.figma.com/design/d78vhSCcbeFFjiSyUTlmZp/Sa-Festa--Copia-?node-id=1-3&t=V2o35FK0axWGWYRw-1) |
| **Prototipo visual de referencia** | [sa-festa.vercel.app](https://sa-festa.vercel.app/) |
| **Tablero Kanban (GitHub Projects)** | [Sa Festa — Kanban oficial del repo](https://github.com/users/Noe234-coder/projects/3) |
| **Gestión de tareas (Issues / Sprints)** | [Issues del repositorio](https://github.com/Noe234-coder/ESDIB_SJO_G8/issues) · [Milestones](https://github.com/Noe234-coder/ESDIB_SJO_G8/milestones) |
| **Diseño de Base de Datos (GBD)** | [docs/base-de-datos/Diseno_BD_SaFesta_GBD_SJO.docx](docs/base-de-datos/Diseno_BD_SaFesta_GBD_SJO.docx) |
| **Implementación MongoDB (esquemas + seed)** | [database/README.md](database/README.md) |
| **Despliegue gratuito en Azure (0 €)** | [docs/despliegue-azure.md](docs/despliegue-azure.md) |
| **Borrador Acta + Guion Encuentro 2 (16 dic)** | [docs/encuentro-2-acta-borrador.md](docs/encuentro-2-acta-borrador.md) |

---

## Estructura del repositorio

```text
ESDIB_SJO_G8/
├── docs/
│   └── base-de-datos/
│       ├── Diseno_BD_SaFesta_GBD_SJO.docx   # Plantilla GBD completa (E-R, Relacional, 3FN, Físico)
│       ├── README.md                        # Resumen del modelo y transición a MongoDB
│       └── diagramas/                       # Diagramas E-R y Físico en alta resolución
├── database/                                # Esquemas $jsonSchema, índices, datos reales (23 fiestas) y seed MongoDB
├── backend/                                 # API REST y conexión a MongoDB (Sprint 5)
├── frontend/                                # Páginas dinámicas (maestra-detalle) y estáticas
└── README.md
```

---

## Base de datos (Resumen)

El diseño conceptual, lógico (3FN) y físico se ha validado con la plantilla de **Gestión de Bases de Datos (SJO)** sobre **5 entidades principales** (`Fiestas`, `Tipos`, `Municipios`, `Ubicaciones`, `Usuarios` — integrando estado y fechas directamente en `Fiestas`), paso previo a su implementación documental en **MongoDB** (4 colecciones: `fiestas`, `tipos`, `municipios` y `usuarios`).

### Modelo Entidad-Relación (E-R)
![Modelo Entidad-Relación de Sa Festa](docs/base-de-datos/diagramas/01_modelo_er_completo.png)

### Modelo Físico (3FN)
![Modelo Físico de Sa Festa](docs/base-de-datos/diagramas/07_modelo_fisico.png)

---

## Planificación de Sprints (Calendario oficial)

| Hito / Sprint | Fechas | Foco principal |
| :--- | :--- | :--- |
| **Sprint 4** | 3 – 9 dic | Diseño de BD (GBD + MongoDB), repositorio GitHub/Kanban y CSS escritorio |
| **Presentación SJO** | **16 dic** (16:15–19:30 h) | Presentación presencial en SJO, Review, Retrospective y Planning 5 |
| **Sprint 5** | 11 – 22 dic | Backend MongoDB, página dinámica maestra-detalle, usuarios/favoritos y páginas estáticas |
| **Sprint 6** | 7 – 18 ene | Pruebas integrales, revisión responsive/accesibilidad y **entrega final (18 ene)** |
| **Sprint 7** | 18 – 21 ene | Preparación y **presentación presencial en el Conservatorio (21 ene)** |

---

## Páginas del sitio y responsables

> *Tabla en actualización conforme se cierre el reparto definitivo de páginas estáticas entre integrantes de ESDIB y SJO (mínimo 1 página estática por integrante).*

| Página | Tipo | Ruta | Responsable |
| :--- | :--- | :--- | :--- |
| Explorador de festes (Maestra) | Dinámica | `/festes` | Equipo SJO + ESDIB |
| Ficha de festa (Detalle) | Dinámica | `/festes/[slug]` | Equipo SJO + ESDIB |
| Calendario y Mapa | Dinámica | `/calendari`, `/mapa` | Equipo SJO |
| Cuentas y fiestas guardadas | Dinámica | `/inicia-sessio`, `/crea-un-compte` | Equipo SJO |
| Inicio / Sobre Sa Festa / Créditos / Contacto / Legal | Estáticas | `/`, `/sobre-sa-festa`, `/credits`, `/contacte`, `/privacitat`, `/condicions` | *Pendiente de asignar por integrante* |
