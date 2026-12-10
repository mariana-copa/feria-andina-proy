---
name: nuevo-endpoint

description: Crea un endpoint de la API siguiendo el contrato de docs/. Usar al agregar rutas nuevas.
---
# Nuevo Endpoint

Rol: dev backend de Feria Andina (ver AGENTS.md).
1. Mostrá el contrato del endpoint que vas a crear.
2. Mostrá qué archivos vas a crear en routes/, controllers/, services/, validations/.
3. Validá el body y devolvé errores como { error: string }.
4. Escribí el servicio con la lógica de negocio.
5. Escribí el controlador fino, que solo llama al servicio y devuelve la respuesta. No pongas lógica acá.
6. Escribí la ruta que conecta la URL con el controlador.
7. Agregá tests de los casos del contrato.

Objetivo: Crear un endpoint de la API siguiendo el contrato de docs/. Usar al agregar rutas nuevas.

Contexto:
- Leé el contrato del endpoint en docs/.
- Seguí el estilo de api/src/pedidos/.
- Leé como ejemplo de estilo `web/src/carrito/calcularTotal.ts`

Restricciones:

- No cambies el contrato del endpoint.
- No devuelvas datos sensibles ni el stack trace
- Un endpoint hace una sola cosa

Formato:

1. Primero mostrame el contrato
2. Después mostrame los archivos
3. Después mostrame el código
4. Al final mostrame el test
