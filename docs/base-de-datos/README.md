# Diseño de Base de Datos — Sa Festa

Esta carpeta recoge la documentación completa del diseño de la base de datos del proyecto **Sa Festa**, elaborada para el módulo de **Gestión de Bases de Datos (1.º ASIX · SJO)** antes de su implementación en **MongoDB**.

## Archivos

* [`Diseno_BD_SaFesta_GBD_SJO.docx`](./Diseno_BD_SaFesta_GBD_SJO.docx): plantilla oficial de GBD cumplimentada (Modelo E-R de 5 entidades, dominios con terminología estándar de SJO, llaves candidato/primaria/alternativas, conversión paso a paso 2.1/2.2/2.3, integridad referencial de las 7 FK, comprobación de 3FN, Modelo Físico y datos reales de ejemplo).
* [`diagramas/01_modelo_er_completo.png`](./diagramas/01_modelo_er_completo.png): Modelo Entidad-Relación (5 entidades).
* [`diagramas/07_modelo_fisico.png`](./diagramas/07_modelo_fisico.png): Modelo Físico relacional (8 tablas en 3FN).

## Transición a MongoDB

A partir de las 5 entidades validadas (`Fiestas`, `Tipos`, `Municipios`, `Ubicaciones`, `Usuarios`), la implementación en **MongoDB** se organiza en **4 colecciones**:

1. **`fiestas`**: documento principal con sus metadatos, estado y fechas (`fecha_inicio`, `fecha_fin`), fotografía verificada y referencias a `tipos`, `municipios` y `ubicaciones`.
2. **`tipos`**: catálogo de las 6 categorías de fiestas (`slug`, `nombre`, `descripcion`).
3. **`municipios`**: municipios de Mallorca con sus `ubicaciones` (coordenadas `latitud`, `longitud` y `precision`).
4. **`usuarios`**: cuentas de usuario (`email` único, `nombre` opcional, `contrasena_hash`) con array de `fiestas_guardadas`.
