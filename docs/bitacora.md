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

---

## 2026-12-13 · Catálogo y TarjetaProducto en React + Redux Toolkit (Paso 2)
- **Quién:** Mariana Soledad Copa
- **Herramienta:** Copilot / Cursor / Antigravity *(dejá solo la que usaste en este paso)*
- **Prompt:** implementar la feature `catalogo` en `/web` con `store.ts` y `hooks.ts` tipados, `catalogoSlice.ts` (`createAsyncThunk` consumiendo `GET /api/productos`), componentes `Catalogo.tsx` y `TarjetaProducto.tsx` con CSS Modules, JSDoc breve en componentes de UI y pruebas con Testing Library.
- Qué propuso la IA: Creó la infraestructura de Redux (`store.ts`, `hooks.ts`, `vite-env.d.ts`), el slice asíncrono (`catalogoSlice.ts`), los componentes `Catalogo.tsx` y `TarjetaProducto.tsx` con sus `.module.css` y una suite inicial de 3 tests en `TarjetaProducto.test.tsx`.
- **Decisión:** 🟡 ajustado
- **Por qué:** Al agregar un test de caso borde con `stock: -1` y ejecutar `npm test -w web`, Vitest falló mostrando en consola que el componente seguía renderizando el precio y `"Stock disponible: -1"` porque validaba la falta de stock con igualdad estricta (`producto.stock === 0`). Además, se incorporó en `AGENTS.md` la regla de reservar JSDoc breve (`/** ... */` con `@example`) para componentes reutilizables de UI.
- **Cómo lo verificamos:** Ajusté la condición en `TarjetaProducto.tsx` a `producto.stock <= 0`, amplié `TarjetaProducto.test.tsx` con los casos borde (`stock: 1`, `stock: -1`), verifiqué tipos con `npx tsc --noEmit -p web/tsconfig.json` y comprobé con `npm test -w web`.

## 2026-12-13 · Implementación de autenticación: Login en API y Web 
- **Quién:** Mariana Soledad Copa
- **Herramienta:** Codex / Copilot
- **Prompt: implementar** `POST /api/auth/login` con middlewares de roles (`autenticar`, `autorizarRol`) en `/api`, y el flujo de inicio/cierre de sesión en `web/src/autenticacion/` (`Login.tsx`, `Login.module.css`, `authSlice.ts`) más la configuración de arranque con Vite (`index.html`, `main.tsx`, `vite.config.ts`).
- **Qué propuso la IA:** Generó el endpoint de login en 4 capas con sus pruebas en Vitest + Supertest; y en el frontend creó `authSlice.ts` con `createAsyncThunk`, el componente `Login` con CSS Modules integrado en `App.tsx` y los archivos de entrada de Vite con proxy `/api` hacia `http://localhost:3000`.
- **Decisión:** 🟡 ajustado
- **Por qué:** En `api/src/validations/auth.validation.ts` había quedado una validación previa que evaluaba la expresión regular sobre el `email` crudo antes de normalizarlo (`trim().toLowerCase()`) y guardaba el correo sin limpiar en `req.loginBody`, provocando un `400` en el test de mayúsculas y espacios. También se tuvieron que corregir los mensajes mostrados a los usuarios en la interfaz porque originalmente eran muy técnicos  en lugar de mensajes claros y amigables. Además, en `/web` reorganizamos los componentes en la carpeta semántica `web/src/autenticacion/` (en lugar de `components/`) y agregamos el script `"dev": "vite"` junto a `index.html`, `main.tsx` y `vite.config.ts` para poder levantar el servidor visual.
- **Cómo lo verificamos:** Tests unitarios y de integración en verde (`npm test -w api` y `npm test -w web`), chequeo estricto de tipos (`npx tsc --noEmit`) y prueba manual levantando ambos servidores (`npm run dev -w api` y `npm run dev -w web`) en el navegador.

