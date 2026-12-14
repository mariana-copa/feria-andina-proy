## Tests
- Regla elegida: Gestión de Stock en Pedidos
- Casos borde de la IA (✅ validados / ❌ descartados):

# ✅ Casos de la lista del agente que SÍ aplican y vamos a cubrir 

## Caso: producto activo con stock 2 y pedido por 2. 
Resultado esperado: 201 Created; stock queda en 0. 
Estado actual: [Falta test]. Los tests crean pedidos con stock sobrante, pero no verifican el límite exacto. 

## Caso: producto activo con stock 0 y pedido por 1. 
Resultado esperado: 409 Conflict; stock permanece en 0 y no se crea el pedido. 
Estado actual: [Falta test]. Hay un caso de stock insuficiente por una unidad en un pedido con varios productos, pero no stock cero. 

## Caso: pedido con un producto existente y otro con ID inexistente. 

Resultado esperado: 404 Not Found; no se crea el pedido ni se descuenta stock. 
Estado actual: [Falta test]. 

## Caso: cancelar un pedido y repetir la misma cancelación. 
Resultado esperado: primera solicitud 200 OK; segunda 409 Conflict; el stock no se repone dos veces. 
Estado actual: [Falta test]. Hay un intento de transición inválida después de cancelar, pero no una segunda cancelación ni una comprobación del stock.

# ❌ Casos de la lista del agente que TACHAMOS

## Caso: al cancelar un pedido con varias líneas, falta uno de los productos referenciados al intentar reponer el stock. Resultado esperado: 404 Not Found; no se repone parcialmente el resto y el pedido no queda cancelado. Estado actual: [Falta test]. El servicio verifica que existan todos los productos antes de incrementar stock, pero no hay un test de fallo atómico en la reposición.

Motivo del tachado: En el contrato de Feria Andina los productos no se eliminan físicamente (solo se desactivan con activo: false), por lo que simular un producto borrado a mitad del ciclo no refleja una regla real del dominio.

## Caso: cantidad -1, 1.5 o mayor que Number.MAX_SAFE_INTEGER. Resultado esperado: 400 Bad Request; no se modifica el stock. Estado actual: [Falta test]. La validación unitaria sí prueba cantidad 0, pero no estos límites.

Motivo del tachado: Para la regla de negocio de stock, probar desbordamientos de enteros de 64 bits (Number.MAX_SAFE_INTEGER) o decimales repetidos en validación no aporta valor frente a las reglas reales de inventario; la validación de enteros positivos ya cubre el límite cantidad <= 0.

- Qué mostró la cobertura:

Al ejecutar npm test -w api -- --coverage enfocándonos en la gestión de stock en pedidos, src/routes/pedidos.ts alcanzó el 100% de cobertura en todas sus métricas, y tanto pedidos.service.ts como pedidos.validation.ts llegaron al 100% de líneas ejecutadas. Lo que quedó sin probar fueron ramas condicionales (% Branch) específicas:

src/services/pedidos.service.ts (82.35% ramas): líneas 20, 24, 47-48 y 53-54, que corresponden a caminos alternativos dentro de las validaciones internas de stock/productos del servicio.

src/validations/pedidos.validation.ts (89.18% ramas): líneas 14, 20, 41 y 44, vinculadas a casos borde de validación de entrada que no se dispararon en la suite.

src/controllers/pedidos.controller.ts (71.42% ramas): línea 6, correspondiente al manejo de errores inesperados delegados por el controlador.
![](./imagenes/cobertura.png)


## Refactors
| Smell | Archivo | Commit |
|---|---|---|
| Duplicación de lógica en la búsqueda y validación de existencia de un pedido (`obtenerPedido` y `cambiarEstadoPedido`) | `api/src/services/pedidos.service.ts` | `refactor: unificar búsqueda y validación de pedido` |
| Función larga con responsabilidades mezcladas en `cambiarEstadoPedido` (validación de reglas de transición de estado mezclada con reposición de stock y actualización) | `api/src/services/pedidos.service.ts` | `refactor(pedidos): extraer validación de transiciones de estado a esTransicionPermitida` |

## Code review (PR: link)
| Comentario de la IA | Veredicto | Motivo |
|---|---|---|
|[Bug potencial] Los identificadores de cooperativa no cumplen el contrato de la API.
Archivo y ubicación: catalogoSlice.ts, línea 11 y productosSemilla.ts, línea 5.
Se consulta con valores como coop-1, pero el endpoint valida que cooperativaId sea un UUID y responde 400 si no lo es. Como una respuesta HTTP no exitosa no activa el fallback de red, la carga real falla. Usen los UUID reales de las cooperativas y mantengan esos IDs en las opciones del catálogo.|🔴 incorrecto|Los identificadores como `coop-1` son datos semilla intencionales de prueba en el frontend porque aún no se conectó ni pobló la base de datos real; recién al integrar contra PostgreSQL se reemplazarán por UUIDs válidos.|

|[Bug potencial] El filtro ofrece cooperativas que nunca se consultan.
Archivo y ubicación: Catalogo.tsx, líneas 15–16 y 20.
La carga se ejecuta una sola vez para la primera cooperativa; después, el selector filtra localmente los resultados. Como la API devuelve productos de una cooperativa por consulta, al elegir otra no habrá productos aunque existan. Consulten al cambiar la selección o carguen un catálogo que incluya todas las cooperativas.|🟢 correcto|Aunque hoy el filtro local funciona con los datos semilla en memoria, al conectar GET /api/productos real se necesitará volver a consultar al servidor cuando cambie la cooperativa seleccionada.|

|[Bug potencial] Se puede agregar al carrito más unidades que las disponibles.
Archivo y ubicación: TarjetaProducto.tsx, línea 22.
El botón solo se desactiva cuando el stock llega a cero. Cada clic agrega otra unidad y el reducer del carrito incrementa la cantidad sin limitarla al stock; así, el pedido puede fallar después por falta de existencias. Limiten la cantidad agregada al stock, idealmente también en el reducer, y agreguen un test que intente superar ese límite.|🟢 correcto|El botón solo se deshabilita cuando stock === 0 sin verificar cuántas unidades ya están en el carrito, permitiendo superar el stock real y provocar un rechazo 409 al confirmar el pedido.|

|[UX / Estados borde] El formato de precio redondea valores con centavos.
Archivo y ubicación: TarjetaProducto.tsx, línea 7.
maximumFractionDigits: 0 muestra, por ejemplo, 1250.50 como $ 1.251. El formato anterior mostraba dos decimales; con precios fraccionarios, la interfaz deja de reflejar el importe exacto. Permitan hasta dos decimales.|🟡 discutible|n la base de datos el precio es numeric(12,2) (puede tener centavos), pero en el contexto de venta minorista en pesos argentinos (ARS) de Feria Andina los precios suelen manejarse en enteros y mostrar ,00 en todas las tarjetas recarga visualmente la grilla. Solo afecta si una cooperativa carga precios con decimales|

- Mi observación: La IA no señaló que en web/src/catalogo/catalogoSlice.ts falta el comentario de una sola línea en español exigido por AGENTS.md sobre las constantes y funciones exportadas

## Seguridad
- npm audit: found 0 vulnerabilities

- Vulnerabilidad corregida: Eliminación del secreto JWT predecible por defecto (`dev-secret`) en `api/src/services/auth.service.ts` (líneas 19 y 29) cuando no está definida la variable de entorno `AUTH_SECRET`, exigiendo su configuración explícita y rechazando tokens forjados con claves por defecto.

(categoría OWASP: …)

La auditoría estática encontró un hallazgo. No se modificó ningún archivo; ya indicaste que no querés cambios por ahora.

|Severity|File|Lines|Vulnerability|Confidence|
|---|---|---|---|---|
|🟠 HIGH	|auth.service.ts	|19, 29	|A01:2025 – Broken Access Control: el secreto JWT predecible dev-secret, usado si falta AUTH_SECRET, permite falsificar la identidad y las claims de autorización.	|8/10|

- Test que lo demuestra: Test en `api/src/services/auth.service.test.ts` (`"rechaza firmar o verificar tokens cuando falta AUTH_SECRET o se usa dev-secret"`) que falló antes del fix (porque el servicio aceptaba y firmaba tokens con `dev-secret`) y pasó tras aplicar la corrección.



