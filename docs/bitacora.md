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





