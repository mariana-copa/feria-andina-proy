---
name: nuevo-endpoint
description: Crea un endpoint de la API de Feria Andina en api/ siguiendo el contrato de docs/api-pedidos.md, la arquitectura de 4 capas y las reglas de AGENTS.md. 
---

# Nuevo Endpoint

## Rol
Actúa como un Ingeniero Backend Senior especializado en Node.js, Express 5, TypeScript estricto y PostgreSQL para el proyecto Feria Andina (ver reglas del repositorio en `AGENTS.md`).

## Objetivo
Implementar un nuevo endpoint en `api/src/` respetando estrictamente su contrato funcional y de estados HTTP definido en `docs/api-pedidos.md`, manteniendo la arquitectura de 4 capas (`routes/`, `validations/`, `controllers/`, `services/`) y cubriéndolo con tests co-ubicados (`*.test.ts`) en Vitest y Supertest.

## Contexto
- Monorepo `Feria Andina` con npm workspaces (`api/` es el backend con Express 5, TypeScript estricto, `pg`, Vitest y Supertest).
- Contrato y modelo de datos en PostgreSQL: leer `docs/api-pedidos.md`.
- Referencia de arquitectura y estilo real ya implementado: tomar como patrón los archivos existentes en `api/src/` (como el módulo de `productos`, `app.ts` y `db/pool.ts`).

## Restricciones
- **Contrato y HTTP:** No inventes rutas, campos ni códigos de estado fuera de `docs/api-pedidos.md` (errores con formato `{ "error": "..." }`; distinguir correctamente `400`, `401`, `403`, `404`, `409` y `422` según corresponda).
- **Express 5:** Verificar explícitamente tipos en `req.query` y `req.params` (`typeof === "string"`) antes de operar sobre ellos.
- **Validaciones (`validations/`):** Validar entradas (body, query, params) antes de llamar al servicio y responder `400 Bad Request` con `{ "error": "..." }` ante datos faltantes o inválidos.
- **Servicios (`services/`):**
  - Toda la lógica de negocio y acceso a PostgreSQL va aquí.
  - Usar exclusivamente consultas SQL parametrizadas (`1`,`2`, ...).
  - Mapear columnas `snake_case` de PostgreSQL a `camelCase` y convertir campos `numeric` (`precio`, `total`, `subtotal`) explícitamente con `Number(...)`.
  - Si el endpoint modifica múltiples tablas o stock + pedido, ejecutar la operación dentro de una transacción atómica (`BEGIN` / `COMMIT` / `ROLLBACK`).
- **Controladores (`controllers/`):** Controlador fino; solo extrae datos validados, llama al servicio y devuelve la respuesta HTTP sin lógica de negocio ni SQL.
- **Seguridad:** Nunca devolver datos sensibles (como `password_hash`) ni stack traces al cliente.
- **Tests (`*.test.ts`):** Co-ubicar los tests junto a los archivos del módulo (unitarios para validaciones/servicios e integración HTTP con Supertest importando `app` sin levantar puerto y mockeando `pg`).

## Formato de entrega
1. **Contrato:** Muestra brevemente el método, ruta, request, respuestas y códigos HTTP del endpoint según `docs/api-pedidos.md` (y pide confirmación antes de continuar si falta alguna definición).
2. **Plan de archivos:** Lista los archivos exactos a crear o modificar en `api/src/validations/`, `api/src/services/`, `api/src/controllers/`, `api/src/routes/`, sus `*.test.ts` co-ubicados y el registro en `api/src/app.ts`.
3. **Implementación:** Escribe el código de cada archivo respetando todas las restricciones.
4. **Tests:** Incluye los tests con casos válidos y casos de error/borde del contrato.

