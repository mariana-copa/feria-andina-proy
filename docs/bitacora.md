# Bitácora de prompts y decisiones — Feria Andina

## 2026-12-09 · Definición de contrato de pedidos, códigos HTTP y arquitectura en 4 capas
- **Quién:** Mariana Soledad Copa
- **Herramienta:** Codex
- **Prompt:** Diseño de modelo relacional en PostgreSQL, contratos de endpoints (`POST /api/pedidos`, `GET /api/pedidos/:id`, `PATCH /api/pedidos/:id/estado`) y separación de responsabilidades en Express (`routes`, `validations`, `controllers`, `services`) sin generar código aún.
- **Qué propuso la IA:** Estructura inicial de tablas (`cooperativa`, `producto`, `pedido`, `detalle_pedido`), flujo transaccional para descuento/reposición de stock y mapeo de errores HTTP.
- **Decisión:** 🟡 ajustado
- **Por qué:** Se ajustó el modelo y las reglas de negocio para garantizar integridad de datos y cubrir las necesidades reales del dominio:
  - Agregué una entidad `usuario` porque es necesaria para manejar el login del sitio, además de agregarle campos para la dirección para cada uno de los roles.
  - No se permiten pedidos vacíos porque un pedido sin productos no tiene qué preparar, qué cobrar ni qué descontar de stock.
  - Los productos subidos por la cooperativa no se pueden eliminar, solo desactivar y solo se edita el precio porque se necesitan para el historial de pedidos.
  - El cálculo del total se guarda solo al confirmar el pedido al igual que el descuento del stock del producto; esto es para evitar inconsistencias.
  - Se agregó un nuevo estado de `cancelado` al pedido porque se considera necesario para manejar los pedidos que no pueden concretarse. Al cancelar, se devuelve el stock descontado.
  - Si no hay stock suficiente, el pedido no se realiza y no se descuenta ninguna cantidad; esto es para evitar inconsistencias en el stock de un producto.

- **Cómo lo verificamos:** Revisión crítica línea por línea de `docs/api-pedidos.md`, cruzando cada tabla y regla de negocio contra los contratos de entrada/salida y los códigos de error por capa.

## 2026-12-12 · Endpoint GET /api/productos 
- **Quién**: Mariana Soledad Copa
- **Herramienta**: Codex
- **Prompt**: implementar `GET /api/productos` con arquitectura en 4 capas (`routes`, `validations`, `controllers`, `services`), consultas SQL parametrizadas con paginación (`LIMIT 20 OFFSET ($2 - 1) * 20`), filtrado por `cooperativaId` y `activo = true`, conversión de `numeric(12,2)` a `number` y suite de tests con Vitest y Supertest.
- **Qué propuso la IA**: Generó el endpoint completo separado en `productosRoutes.ts`, `productosValidation.ts`, `productosController.ts` y `productosService.ts`, junto con `app.ts`, `index.ts`, `pool.ts` y la suite de pruebas `productos.test.ts` cubriendo validación de query params (400), paginación y conversión numérica de precios.
- **Decisión:** 🟡 ajustado
- **Por qué:** La arquitectura en 4 capas, el SQL parametrizado y la conversión explícita de `numeric(12,2)` a `number` cumplieron con `AGENTS.md` y `docs/api-pedidos.md`, pero fue necesario revisar los comentarios por función, actualizar `AGENTS.md` y ampliar los casos borde en los tests.
- **Cómo lo verificamos:** Ejecución de `npx tsc --noEmit -p api/tsconfig.json` sin errores de tipos, corrida de tests con `npm test -w api` (Vitest + Supertest) sumando casos borde (`pagina=0`, `cooperativaId` faltante, conversión de `precio` a `number` y lista vacía).

## 2026-12-13 · Catálogo y TarjetaProducto en React + Redux Toolkit (Paso 2)
- **Quién:** Mariana Soledad Copa
- **Herramienta:** Codex
- **Prompt:** implementar la feature `catalogo` en `/web` con `store.ts` y `hooks.ts` tipados, `catalogoSlice.ts` (`createAsyncThunk` consumiendo `GET /api/productos`), componentes `Catalogo.tsx` y `TarjetaProducto.tsx` con CSS Modules, JSDoc breve en componentes de UI y pruebas con Testing Library.
- **Qué propuso la IA:** Creó la infraestructura de Redux (`store.ts`, `hooks.ts`, `vite-env.d.ts`), el slice asíncrono (`catalogoSlice.ts`), los componentes `Catalogo.tsx` y `TarjetaProducto.tsx` con sus `.module.css` y una suite inicial de 3 tests en `TarjetaProducto.test.tsx`.
- **Decisión:** 🟡 ajustado
- **Por qué:** Al agregar un test de caso borde con `stock: -1` y ejecutar `npm test -w web`, Vitest falló mostrando en consola que el componente seguía renderizando el precio y `"Stock disponible: -1"` porque validaba la falta de stock con igualdad estricta (`producto.stock === 0`). Además, se incorporó en `AGENTS.md` la regla de reservar JSDoc breve (`/** ... */` con `@example`) para componentes reutilizables de UI.
- **Cómo lo verificamos:** Ajusté la condición en `TarjetaProducto.tsx` a `producto.stock <= 0`, amplié `TarjetaProducto.test.tsx` con los casos borde (`stock: 1`, `stock: -1`), verifiqué tipos con `npx tsc --noEmit -p web/tsconfig.json` y comprobé con `npm test -w web`.

## 2026-12-13 · Endpoints y vistas de pedidos por rol (backend y frontend)
- **Quién:** Mariana Soledad Copa
- **Herramienta:** Codex
- **Prompt:** Skills `nuevo-endpoint` y `diseno-feria-andina` + contrato `docs/api-pedidos.md` para implementar el flujo completo de pedidos (`POST`, `GET`, `PATCH /estado`) en memoria y sus vistas por rol en React/Redux.
- **Qué propuso la IA:** Generó la arquitectura en 4 capas en `/api` con validación de transiciones (`409`) y reposición atómica de stock al cancelar, y en `/web` creó `pedidosSlice.ts` junto con las vistas diferenciadas para `comprador` y `cooperativa` siguiendo la guía de diseño.
- **Decisión:** 🟢 aceptado
- **Por qué:** Cumplía con la arquitectura en 4 capas, la separación de vistas por rol y la identidad visual de `diseno-feria-andina`.
- **Cómo lo verificamos:** Tests de integración con Vitest y Supertest (`npm test -w api`, `npm test -w web`) y revisión manual posterior donde se registraron los fallos pendientes.

## 2026-12-14 · Refactorización, code review crítico y corrección OWASP (`dev-secret`)
- **Quién:** Mariana Soledad Copa
- **Herramienta:** Copilot
- **Prompt:** Prompts de ronda de calidad (Pasos 1 a 4): cobertura con `coverage-v8`, refactorización de `pedidos.service.ts`, revisión del diff `frontend-catalogo` y auditoría OWASP Top 10:2025 sobre `/api`.
- **Qué propuso la IA:** Extrajo `buscarPedidoOError` y `esTransicionPermitida` en `pedidos.service.ts`, señaló 6 hallazgos en el catálogo y detectó el fallback predecible `'dev-secret'` en `auth.service.ts` (`A01:2025 – Broken Access Control`).
- **Decisión:** 🟡 ajustado
- **Por qué:** Se aplicaron los refactores y el fix de seguridad en `auth.service.ts` exigiendo `AUTH_SECRET` explícito, pero en el code review del catálogo se descartó como falso positivo el reclamo sobre IDs semilla (`coop-1`) previos a la base de datos.
- **Cómo lo verificamos:** Cobertura en verde con Vitest, tabla de veredictos del PR, `npm audit` (`0 vulnerabilities`) y test TDD rojo → verde en `auth.service.test.ts`.

## 2026-12-14 · Migración a PostgreSQL (Neon), catálogo multi-cooperativa y cercanía
- **Quién:** Mariana Soledad Copa
- **Herramienta:** Codex
- **Prompt:** Migrar los servicios de autenticación, productos, pedidos y reportes desde memoria a PostgreSQL en Neon; habilitar `GET /api/productos` sin filtro obligatorio de cooperativa y conectar `localidad` de usuarios y cooperativas para ordenar el catálogo por cercanía.
- **Qué propuso la IA:** Conectó el pool `pg` a Neon con consultas parametrizadas, agregó `JOIN cooperativa` en `productos.service.ts` para exponer `cooperativaNombre` y `cooperativaLocalidad`, devolvió `localidad` en el login y habilitó el selector de ordenamiento por cercanía en `Catalogo.tsx` y Redux.
- **Decisión:** 🟡 ajustado
- **Por qué:** Se volvió opcional el parámetro `cooperativaId` en `GET /api/productos` y se corrigió `Catalogo.tsx` para pedir todos los productos en lugar de un ID fijo de cooperativa. Se activó el orden automático por cercanía al iniciar sesión.
- **Cómo lo verificamos:** test (`npm test -w api` y `npm test -w web`), verificación de tipos (`tsc --noEmit`), revisión de código y prueba manual en navegador con usuarios de distintas localidades (`sol@feria.test` en Maimará y `luz@feria.test` en Tilcara).



