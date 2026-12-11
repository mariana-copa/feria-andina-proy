# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
Codex

## Cadena de prompts
### Paso 1 · Modelo de datos
- Prompt: 
Rol
Actuá como backend dev senior en Express + PostgreSQL.

Objetivo
Diseñar el modelo de datos para cooperativas, productos y pedidos, con sus relaciones.

Contexto
- MVP: 2 roles con login simple, cooperativa y comprador.
- ABM de productos con stock.
- Un comprador arma un pedido y lo confirma.
- La cooperativa cambia el estado del pedido: recibido, preparado, entregado.
- Panel con ventas por producto y por mes.
- Monorepo: web y api. Back: Node + Express + PostgreSQL + Vitest.

Restricciones
- Sin código todavía. Solo modelo.
- Incluir la entidad necesaria para guardar a los que se registran y su rol.
- Sin agregar entidades fuera del MVP.
- TypeScript estricto: sin any.
- Dominio en español.

Formato
Para cada entidad: nombre, campos, tipo y si es obligatorio.
Después: relaciones entre entidades, en una lista.
Al final: qué falta definir, en preguntas.

### Qué revisé: revise que se encuentren la entidades solicitadas para el MVP, que un pedido solo pueda hacerse por cooperativa ademas de las preguntas hechas por el agente sobre lo que falta definir.

### Qué corregí y por qué: 
Agregue una entidad usuario porque es necesaria para manejar el login del sitio, además de agregarle campos para la dirección para cada uno de los roles.

No se permiten pedidos vacíos porque un pedido sin productos no tiene qué preparar, qué cobrar ni qué descontar de stock.

Los productos subidos por la cooperativa no se pueden eliminar, solo desactivar y solo se edita el precio porque se necesitan para el historial de pedidos.

El calculo del total se guarda solo al confirmar el pedido al igual que el descuento del stock del producto, esto es para evitar inconsistencias.

Se agrega un nuevo estado de cancelado al pedido porque se considera necesario para manejar los pedidos que no pueden concretarse. Al cancelar, se devuelve el stock descontado.

Si no hay stock suficiente, el pedido no se realiza y no se descuenta ninguna cantidad, esto es para evitar inconsistencias en el stock de un producto. 


### Paso 2 · Contrato de endpoints 

- Prompt:
Rol

Actuá como backend dev senior en Node.js + Express + PostgreSQL.

Objetivo

Definir el contrato de endpoints para crear (confirmar) un pedido, consultarlo y cambiar su estado.

Contexto y Reglas de Negocio

- Fuente de verdad: lee [api-pedidos.md](docs/api-pedidos.md). Respetá exactamente sus tablas, columnas, relaciones y reglas sin modificar nada.

- `POST /api/pedidos` es el acto de confirmar el pedido: ejecuta en una única transacción atómica la validación de stock (y que todos los productos estén activos y pertenezcan a la cooperativa del pedido, sin duplicados y con cantidad >= 1), el descuento del stock, el cálculo/guardado del `total` y la creación en estado `recibido`. Si algún ítem falla o no tiene stock suficiente, se aborta todo sin crear el pedido ni descontar stock.

- `PATCH /api/pedidos/:id/estado` (solo `cooperativa` dueña del pedido): transiciones válidas `recibido` -> `preparado` | `cancelado`, y `preparado` -> `entregado` | `cancelado` (reponiendo el stock descontado en una transacción al cancelar). Desde `entregado` o `cancelado` no se permiten cambios.

- `GET /api/pedidos/:id`: solo accesible por el `comprador` que lo creó o la `cooperativa` destinataria del pedido.

Restricciones

- Sin código de implementación todavía. Solo el contrato de la API.

- No cambiar el modelo aprobado ni agregar endpoints fuera de los 3 solicitados.

- Dominio en español.

Formato

Para cada endpoint: método, ruta, quién puede llamarlo (rol y validación de pertenencia), body/params, respuesta exitosa con JSON de ejemplo, y errores esperados con código HTTP.

Ejemplo few-shot:

POST /api/pedidos

Rol: comprador

Body: { "cooperativaId": "uuid", "detalles": [{ "productoId": "uuid", "cantidad": 2 }] }

Respuesta 201: { "id": "uuid", "estado": "recibido", "total": 5000.00, "creadoEn": "2026-05-10T10:00:00Z" }

Errores:

- 400: { "error": "El pedido debe contener al menos un producto activo de la cooperativa, con cantidad mayor a cero y sin duplicados" }

- 422: { "error": "Stock insuficiente para producto X. Disponible: 1, solicitado: 2" }

Ahora definí con ese mismo formato:

1. POST /api/pedidos - crear y confirmar pedido

2. GET /api/pedidos/:id - consultar un pedido con sus detalles

3. PATCH /api/pedidos/:id/estado - cambiar estado del pedido

### Qué revisé: revise que el contrato cubra lo solicitado para lo que tiene que ver con el pedido de un comprador, ademas de que repeste lo definido anteriormente en el modelo de datos 


### Qué corregí y por qué: 
- Agregué que todos los endpoints necesitan de un usuario autenticado porque  no estaba explicitado el comportamiento ni el código de error HTTP cuando falta el token o la sesión es inválida.

- Agregué el error 403 Forbidden en POST /api/pedidos para dejar explícito en el contrato qué respuesta devolver si un usuario con rol cooperativa intenta crear un pedido

## Paso 3 · Estructura en Express

- Prompt:

Rol
Actuá como backend dev senior en Node.js + Express + TypeScript.

Objetivo
Definir la estructura de carpetas y la separación de responsabilidades en Express para el módulo de pedidos, basándote en el contrato aprobado en `@docs/api-pedidos.md`.

Contexto
- Workspace `/api` del monorepo Feria Andina (Node.js + Express + PostgreSQL + TypeScript estricto + Vitest).
- Sigue las convenciones de `@AGENTS.md`.
- El módulo se organizará en 4 capas dentro de `api/src/`:
  - `api/src/routes/pedidos.ts`
  - `api/src/validations/pedidos.validation.ts`
  - `api/src/controllers/pedidos.controller.ts`
  - `api/src/services/pedidos.service.ts`

Restricciones
- NO escribas código TypeScript, firmas de funciones ni consultas SQL todavía. Solo diseño arquitectónico en Markdown.
- Respetá exactamente los 3 endpoints, roles y reglas de negocio definidos en `@docs/api-pedidos.md`.

Formato
Entregá la respuesta en Markdown (lista para sumar a `docs/api-pedidos.md`) organizada en estas 3 secciones:
1. Árbol de carpetas del módulo de pedidos dentro de `api/src/` (incluyendo la ubicación de los futuros tests en Vitest).
2. Responsabilidad de cada capa/archivo: qué hace y qué NO debe hacer cada uno (`routes`, `validations`, `controllers` y `services`).
3. Flujo de una petición: paso a paso de cómo viaja la solicitud por las 4 capas en `POST /api/pedidos` hasta responder `201` o `422`.

### Qué revisé: Revisé lo que hace cada capa y el flujo de una petición 

### Qué corregí y por qué: 
- corregí en el flujo que se tenga en cuenta que si el rol no es comprador se debe mostrar el error 403, porque no se explicitaba el codigo HTTP.

## Paso 4 · Validaciones y errores

- Prompt:
Rol
Actuá como backend dev senior en Node.js + Express + TypeScript.

Objetivo:
detallar qué se valida en cada endpoint, en qué capa arquitectónica ocurre y con qué código HTTP exacto responde cada caso de error.

Contexto:
- Leé `docs/api-pedidos.md` en donde ya están definidos:
  1. El contrato de los tres endpoints: `POST /api/pedidos`, `GET /api/pedidos/:id` y `PATCH /api/pedidos/:id/estado`.
  2. La estructura en 4 capas en Express (`routes`, `validations`, `controllers`, `services`) junto con el flujo detallado de `POST /api/pedidos`.

Restricciones:
- No escribas código ni bloques de implementación en TypeScript, JavaScript ni SQL; mantente estrictamente en el nivel de especificación funcional y arquitectónica.
- Mantén coherencia total con los endpoints, capas y códigos HTTP ya definidos en `docs/api-pedidos.md`, sin agregar endpoints nuevos ni cambiar reglas acordadas.
- Utiliza terminología de dominio en español (`cooperativa`, `comprador`, `producto`, `pedido`, `detalle`).

Formato:

- Organiza el contenido con listas estructuradas por bloques: primero las validaciones transversales y luego un apartado claro para cada endpoint (`POST /api/pedidos`, `GET /api/pedidos/:id`, `PATCH /api/pedidos/:id/estado`), diferenciando autenticación/permisos (rutas/servicio), validaciones de formato (capa de validación) y reglas de negocio (capa de servicio), y explicitando cada código HTTP.

### Qué revisé: las validaciones transversales y por capa definidas en docs/api-pedidos.md

## Qué corregí y por qué: corregí en POST /api/pedidos, Reglas de negocio — servicio el código HTTP, porque no había guardado los cambios hechos a mi api-pedidos.md por lo que se arrastro el código equivocado.

## Una decisión que tomó el equipo (y no la IA)

El equipo decidió agregar la direccion de los roles existentes para asi ir más alla del MVP solicitado, para aplicar una funcionalidad de cercanía entre cooperativas y compradores.

## Qué skill usaría más y por qué

Usaría más el skill de debug-error porque es una gran guía para afrontar los errores que van a surgir. Como solo la IA y el desarrollador están realizando los tests, sin contar con alguien externo que los revise, necesitamos un proceso claro para detectar, entender y corregir errores sin romper lo que ya funciona.


