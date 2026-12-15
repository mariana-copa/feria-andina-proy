### Tipos expresados como tipos de PostgreSQL.

### `usuario`

| Campo | Tipo | Obligatorio |
|---|---|---|
| `id` | `uuid` | Sí |
| `nombre` | `text` | Sí |
| `email` | `text` | Sí |
| `hash_contrasena` | `text` | Sí |
| `rol` | `text` (`cooperativa` o `comprador`) | Sí |
| `localidad` | `text` | No (puede ser `null`) |
| `barrio` | `text` | No |
| `calle` | `text` | No |
| `numero_celular` | `text` | No |

`email` es único. `rol` admite únicamente `cooperativa` o `comprador`.

### `cooperativa`

| Campo | Tipo | Obligatorio |
|---|---|---|
| `id` | `uuid` | Sí |
| `usuario_id` | `uuid` | Sí |
| `nombre` | `text` | Sí |
| `localidad` | `text` | Sí |
| `barrio` | `text` | Sí |
| `calle` | `text` | No |

`usuario_id` es único y referencia a `usuario`.

### `producto`

| Campo | Tipo | Obligatorio |
|---|---|---|
| `id` | `uuid` | Sí |
| `cooperativa_id` | `uuid` | Sí |
| `nombre` | `text` | Sí |
| `descripcion` | `text` | No |
| `precio` | `numeric(12,2)` | Sí |
| `stock` | `integer` | Sí |
| `activo` | `boolean` | Sí |
| `creado_en` | `timestamptz` | Sí |

El precio debe ser mayor que cero y el stock igual o mayor que cero. Un producto desactivado se conserva y solo se permite editar su precio.

### `pedido`


| Campo | Tipo | Obligatorio |
|---|---|---|
| `id` | `uuid` | Sí |
| `comprador_id` | `uuid` | Sí |
| `cooperativa_id` | `uuid` | Sí |
| `estado` | `text` (`recibido`, `preparado`, `entregado`, `cancelado`) | Sí |
| `total` | `numeric(12,2)` | Sí |
| `creado_en` | `timestamptz` | Sí |
| `actualizado_en` | `timestamptz` | Sí |

El total se calcula y guarda al confirmar. Los reportes mensuales agrupan por `creado_en`.

### `detalle_pedido`

| Campo | Tipo | Obligatorio |
|---|---|---|
| `pedido_id` | `uuid` | Sí |
| `producto_id` | `uuid` | Sí |
| `cantidad` | `integer` | Sí |
| `precio_unitario` | `numeric(12,2)` | Sí |


La clave primaria es compuesta por (`pedido_id`, `producto_id`), de modo que un producto aparece como máximo en una línea por pedido. La cantidad y el precio unitario deben ser mayores que cero.

## Relaciones y reglas

- Un `usuario` con rol `cooperativa` tiene un perfil `cooperativa`; cada perfil pertenece a un solo usuario.
- Una `cooperativa` tiene muchos `producto`; cada producto pertenece a una cooperativa.
- Un `usuario` con rol `comprador` puede realizar muchos `pedido`.
- Cada `pedido` pertenece a un comprador y a una sola cooperativa.
- Un `pedido` confirmado contiene al menos un `detalle_pedido`; no se permiten pedidos vacíos.
- Cada `detalle_pedido` referencia un producto. Todos los productos de un pedido deben pertenecer a la cooperativa del pedido.
- Al confirmar, si hay stock suficiente, se descuenta la cantidad pedida y se guarda el total. Si no hay stock suficiente, el pedido no se realiza y no se descuenta ninguna cantidad. La confirmación y el descuento deben ejecutarse como una única operación.
- Al cambiar cantidades, se modifica la línea existente; si la cantidad llega a cero, se quita esa línea. Un pedido sin líneas no se puede confirmar.
- Se pueden cancelar pedidos. Al cancelar un pedido confirmado, se devuelve el stock descontado.
- Los productos no se eliminan. Los desactivados se conservan y solo admiten cambios de precio.


## Contrato de endpoints 

### Catálogo público de productos

`GET /api/productos` permite consultar el catálogo sin autenticación. La consulta admite `cooperativaId` (opcional, UUID) para filtrar por cooperativa y `pagina` (opcional, entero positivo, por defecto `1`). Cada página contiene hasta 20 productos.

Cada producto del catálogo incluye `cooperativaNombre` y `cooperativaLocalidad` obtenidos del perfil de la cooperativa; `cooperativaLocalidad` puede ser `null`.

Responde `200 OK` con un arreglo ordenado por nombre de productos activos. Sin `cooperativaId`, incluye productos activos de todas las cooperativas; con un UUID válido, limita el resultado a esa cooperativa. Un UUID inválido o un valor repetido/no textual responde `400 Bad Request` con `{ "error": "cooperativaId debe tener formato UUID válido" }`. Un valor inválido de `pagina` responde `400` con `{ "error": "pagina debe ser un entero positivo" }`.

### ABM de productos para cooperativas

Los tres endpoints requieren `autenticar` y el rol `cooperativa`. El `cooperativaId` siempre se toma del token. Los productos se almacenan en PostgreSQL.

- `GET /api/productos/mios`: devuelve todos los productos propios, activos e inactivos (`200`).
- `POST /api/productos`: recibe `{ "nombre": "Papa", "descripcion": null, "precio": 100, "stock": 5, "imagenUrl": null }`. `nombre` no puede estar vacío; `precio` debe ser finito y mayor que cero; `stock` entero no negativo; descripción e imagen son opcionales y aceptan `null`. Crea el producto activo con UUID y responde `201`.
- `PATCH /api/productos/:id`: requiere UUID y al menos un campo válido entre `nombre`, `descripcion`, `precio`, `stock`, `imagenUrl` y `activo`; responde `200` con el producto actualizado. Errores: `400` por UUID o cuerpo inválido, `401` por autenticación, `403` si no hay cooperativa asociada o el producto pertenece a otra, `404` si no existe.

La baja lógica se realiza con `{ "activo": false }`; el producto y el historial de pedidos se conservan. Para ofrecer un artículo distinto, debe crearse un producto nuevo con `POST`.

Autenticación
Todos los endpoints requieren un usuario autenticado.
- 401 Unauthorized: usuario no autenticado o token inválido/expirado.
  { "error": "No autenticado" }

`POST /api/auth/login` responde con `{ "token": "...", "usuario": { "id": "uuid", "email": "...", "rol": "comprador", "cooperativaId": null, "localidad": "Tilcara" } }`. `localidad` contiene el dato del usuario y puede ser `null` si no está cargado.

0. Listar pedidos
Método y ruta: GET /api/pedidos

Quién puede llamarlo: usuario autenticado con rol comprador o cooperativa. El comprador recibe únicamente sus pedidos; la cooperativa recibe únicamente los pedidos dirigidos a su perfil.

Query opcional: `estado`, que admite `recibido`, `preparado`, `entregado` o `cancelado`.

Respuesta 200 OK: arreglo de pedidos, ordenados por `creado_en` descendente. Puede ser `[]` cuando no hay resultados. Los pedidos tienen la misma estructura que GET /api/pedidos/:id.

Errores esperados:
- 400 Bad Request: el estado no pertenece a los valores permitidos.
- 401 Unauthorized: usuario no autenticado o token inválido/expirado.

1. Crear y confirmar un pedido
Método y ruta: POST /api/pedidos

Quién puede llamarlo: usuario autenticado con rol comprador.

Body:
{
  "cooperativaId": "uuid",
  "detalles": [
    { "productoId": "uuid", "cantidad": 2 }
  ]
}
detalles debe contener al menos un producto, sin IDs duplicados y con cantidades enteras mayores o iguales a 1. Todos los productos deben estar activos y pertenecer a la cooperativa indicada.

La validación de los productos, el descuento de stock, el cálculo y guardado de total y la creación del pedido en estado recibido se realizan como una única transacción atómica. El pedido y sus detalles no se crean, y no se descuenta stock, si falla algún ítem.

Respuesta 201 Created:
{
  "id": "uuid",
  "estado": "recibido",
  "total": 5000.00,
  "creadoEn": "2026-05-10T10:00:00Z"
}
Errores esperados:
- 400 Bad Request: body inválido, detalles vacíos, cantidades menores que 1 o productos duplicados.
  {
    "error": "El pedido debe contener al menos un producto activo de la cooperativa, con cantidad mayor a cero y sin duplicados"
  }
- 403 Forbidden: el usuario autenticado no tiene rol comprador.

- 404 Not Found: la cooperativa o alguno de los productos no existe.
- 409 Conflict: no hay stock suficiente para alguno de los productos.
  {
    "error": "Stock insuficiente para producto X. Disponible: 1, solicitado: 2"
  }
- 422 Unprocessable Entity: producto inactivo o perteneciente a otra cooperativa.

2. Consultar un pedido con sus detalles
Método y ruta: GET /api/pedidos/:id

Quién puede llamarlo: usuario autenticado que sea el comprador que creó el pedido, o usuario con rol cooperativa cuyo perfil sea la cooperativa destinataria del pedido.

Params: id es el UUID del pedido.

Respuesta 200 OK:
{
  "id": "uuid",
  "compradorId": "uuid",
  "cooperativaId": "uuid",
  "estado": "recibido",
  "total": 5000.00,
  "creadoEn": "2026-05-10T10:00:00Z",
  "actualizadoEn": "2026-05-10T10:00:00Z",
  "detalles": [
    {
      "productoId": "uuid",
      "cantidad": 2,
      "precioUnitario": 2500.00
    }
  ]
}
Errores esperados:
- 400 Bad Request: id no tiene formato UUID.
- 403 Forbidden: el usuario autenticado no es el comprador del pedido ni la cooperativa destinataria.
- 404 Not Found: el pedido no existe.
3. Cambiar el estado del pedido
Método y ruta: PATCH /api/pedidos/:id/estado

Quién puede llamarlo: usuario autenticado con rol cooperativa, cuyo perfil sea la cooperativa destinataria del pedido.

Params: id es el UUID del pedido.

Body:
{
  "estado": "preparado"
}
Transiciones permitidas:
- recibido → preparado o cancelado
- preparado → entregado o cancelado
Al cancelar, se repone en una única transacción el stock descontado para las líneas del pedido. Desde entregado o cancelado no se permiten cambios.

Respuesta 200 OK:
{
  "id": "uuid",
  "estado": "preparado",
  "actualizadoEn": "2026-05-10T11:00:00Z"
}
Errores esperados:
- 400 Bad Request: UUID inválido o body inválido (falta estado o el valor no es reconocido).
- 403 Forbidden: la cooperativa autenticada no es la destinataria del pedido.
- 404 Not Found: el pedido no existe.
- 409 Conflict: el pedido ya está en estado entregado o cancelado, o su estado actual no permite la transición solicitada.

## Estructura en Express

1. Árbol de carpetas del módulo de pedidos

```api/src/
├── routes/
│   ├── pedidos.ts
│   └── pedidos.test.ts
├── validations/
│   ├── pedidos.validation.ts
│   └── pedidos.validation.test.ts
├── controllers/
│   ├── pedidos.controller.ts
│   └── pedidos.controller.test.ts
└── services/
    ├── pedidos.service.ts
    └── pedidos.service.test.ts
```

Los tests se ubican junto al archivo que cubren y usan Vitest. Las pruebas del servicio deben cubrir las reglas de negocio y la atomicidad de las operaciones; las de rutas y controladores, la integración HTTP y sus respuestas.

2. Responsabilidad de cada capa y archivo

routes/pedidos.ts — rutas

Registra los endpoints del contrato: POST /api/pedidos, GET /api/pedidos, GET /api/pedidos/:id y PATCH /api/pedidos/:id/estado.
Conecta cada ruta con la validación y el controlador correspondientes.
Requiere autenticación para todos los endpoints y aplica el rol general permitido: comprador para crear; comprador o cooperativa para listar y consultar; cooperativa para cambiar el estado.
No implementa reglas de negocio, acceso a datos ni lógica de transacciones. La autorización sobre un pedido específico —que sea del comprador o de la cooperativa destinataria— debe verificarse usando la identidad autenticada y el pedido.

validations/pedidos.validation.ts — validaciones

Comprueba formato y estructura de los parámetros y cuerpos según el contrato.
Para crear: valida cooperativaId, que detalles no esté vacío, que cada cantidad sea un entero mayor o igual a 1 y que no se repitan productoId.
Para consultar y cambiar el estado: valida el UUID de id; para cambiarlo, valida que el cuerpo incluya un estado con el formato esperado.
Los errores de forma o contenido inválido se traducen a 400 Bad Request.
No consulta la base de datos ni decide si un producto existe, está activo, pertenece a una cooperativa o tiene stock suficiente. Tampoco decide si una transición es válida según el estado actual.

controllers/pedidos.controller.ts — controladores

Recibe las solicitudes ya validadas, obtiene la identidad autenticada y coordina la llamada al servicio adecuado.
Transforma el resultado del servicio a la respuesta HTTP definida para cada endpoint: 201 al crear, 200 al consultar o actualizar, y los errores contractuales correspondientes.
Pasa al servicio los datos necesarios para comprobar la autorización a nivel del recurso.
No contiene reglas de negocio, cálculos de totales, consultas ni lógica de transacciones.

services/pedidos.service.ts — servicios

Implementa las reglas de negocio y la interacción con PostgreSQL.
Al crear un pedido, comprueba la cooperativa y los productos; exige que todos existan, estén activos y pertenezcan a la cooperativa indicada. Comprueba el stock, calcula y guarda el total, crea el pedido en estado recibido y sus detalles, y descuenta el stock.
Ejecuta la creación, las comprobaciones necesarias y el descuento de stock como una única operación atómica. Si falla un ítem, no crea el pedido ni sus detalles y no descuenta stock.
Para consultar, obtiene el pedido con sus detalles y comprueba que quien consulta sea el comprador que lo creó o la cooperativa destinataria.
Para cambiar el estado, valida las transiciones permitidas y que la cooperativa autenticada sea la destinataria. Al cancelar, repone el stock en una única transacción.
No conoce detalles de Express ni construye respuestas HTTP.

3. Flujo de una petición: POST /api/pedidos

Ruta: recibe la solicitud, requiere un usuario autenticado con rol comprador y la dirige a la validación del cuerpo. Si no está autenticado, responde 401 con el error definido en el contrato; si el rol no corresponde, responde 403 Forbidden.
Validación: comprueba que el cuerpo tenga cooperativaId y al menos un detalle, que las cantidades sean enteros mayores o iguales a 1 y que no haya productoId duplicados. Si el cuerpo es inválido, responde 400 con el mensaje contractual.
Controlador: obtiene la identidad del comprador autenticado y entrega los datos validados y esa identidad al servicio.
Servicio: verifica la existencia de la cooperativa y de cada producto. Si la cooperativa o un producto no existe, el error corresponde a 404. Si algún producto está inactivo o pertenece a otra cooperativa, corresponde a 422.
Servicio, operación atómica: comprueba el stock de todos los productos. Si falta stock, cancela la operación completa y devuelve 409 con el mensaje contractual de stock insuficiente. Si hay stock suficiente, crea el pedido en estado recibido, crea sus detalles con los precios unitarios aplicables, calcula y guarda el total, y descuenta las cantidades solicitadas, todo dentro de la misma transacción.
Controlador y ruta: si la transacción termina correctamente, responden 201 Created con id, estado, total y creadoEn, según el contrato. Si el servicio devuelve un error contractual, el controlador lo traduce al código y cuerpo HTTP correspondiente.

## Validaciones y errores 

Validaciones transversales
- Autenticación — rutas: los tres endpoints requieren un usuario autenticado. Si no hay sesión válida o el token es inválido o expiró, responden 401 Unauthorized con {"error":"No autenticado"}.
- Permisos generales — rutas: las rutas aplican los roles admitidos por endpoint. Si el usuario está autenticado pero su rol no está permitido, responden 403 Forbidden.
- Formato y estructura — capa de validación: valida los parámetros y cuerpos definidos en el contrato. Si un valor tiene formato inválido o falta una estructura requerida, responde 400 Bad Request.
- Existencia, pertenencia y reglas del pedido — servicio: consulta los datos y aplica las reglas de negocio. El servicio informa errores contractuales al controlador; el controlador los traduce al código HTTP correspondiente.
- Autorización sobre un pedido específico — servicio: se comprueba con la identidad autenticada y el pedido. Si quien consulta o actualiza no está autorizado para ese recurso, corresponde 403 Forbidden.

POST /api/pedidos

Autenticación y permisos — rutas
- Requiere un usuario autenticado. Si no lo está, responde 401 Unauthorized con el error definido en el contrato.
- Requiere rol comprador. Si el usuario tiene otro rol, responde 403 Forbidden.
Validaciones de formato — capa de validación
- cooperativaId debe tener el formato UUID esperado.
- detalles debe estar presente y contener al menos un producto.
- Cada productoId debe tener el formato esperado.
- Cada cantidad debe ser un entero mayor o igual a 1.
- No se permiten productoId duplicados.
- Si el cuerpo incumple estas condiciones, responde 400 Bad Request con el mensaje contractual: “El pedido debe contener al menos un producto activo de la cooperativa, con cantidad mayor a cero y sin duplicados”.
Reglas de negocio — servicio
- Comprueba que exista la cooperativa indicada. Si no existe, responde 404 Not Found.
- Comprueba que exista cada producto. Si alguno no existe, responde 404 Not Found.
- Comprueba que todos los productos estén activos y pertenezcan a la cooperativa indicada. Si algún producto está inactivo o pertenece a otra cooperativa, responde 422 Unprocessable Entity.
- Comprueba que haya stock suficiente para cada producto. Si no alcanza, responde 409 Conflict, con el mensaje contractual que identifica el producto, el stock disponible y la cantidad solicitada.
- La creación del pedido y sus detalles, el cálculo y guardado del total y el descuento de stock forman una única operación atómica. Si falla un ítem, no se crea el pedido ni sus detalles y no se descuenta stock.
- Si la operación termina correctamente, responde 201 Created.

GET /api/pedidos/:id

Autenticación y permisos — rutas y servicio
- Requiere un usuario autenticado. Si no lo está, responde 401 Unauthorized con el error definido en el contrato.
- La ruta admite los roles comprador y cooperativa. Un rol distinto responde 403 Forbidden.
- El servicio comprueba que el comprador sea quien creó el pedido o que la cooperativa autenticada sea la destinataria. Si no se cumple ninguna condición, responde 403 Forbidden.
Validaciones de formato — capa de validación
- id debe tener formato UUID.
- Si el formato es inválido, responde 400 Bad Request.

Reglas de negocio — servicio
- Busca el pedido y obtiene sus detalles. Si el pedido no existe, responde 404 Not Found.
- Si el pedido existe y el usuario no está autorizado para consultarlo, responde 403 Forbidden.
- Si la consulta es válida, responde 200 OK con el pedido y sus detalles.

PATCH /api/pedidos/:id/estado

Autenticación y permisos — rutas y servicio
- Requiere un usuario autenticado. Si no lo está, responde 401 Unauthorized con el error definido en el contrato.
- La ruta requiere rol cooperativa. Un usuario con otro rol responde 403 Forbidden.
- El servicio comprueba que el perfil de la cooperativa autenticada corresponda a la cooperativa destinataria del pedido. Si no coincide, responde 403 Forbidden.

Validaciones de formato — capa de validación
- id debe tener formato UUID.
- El cuerpo debe incluir estado con el formato esperado.
- Si el UUID o el cuerpo son inválidos, responde 400 Bad Request.

Reglas de negocio — servicio
- Comprueba que exista el pedido. Si no existe, responde 404 Not Found.
- Valida las transiciones permitidas: recibido a preparado o cancelado, y preparado a entregado o cancelado.
- Si el pedido ya está entregado o cancelado, o la transición solicitada no está permitida desde su estado actual, responde 409 Conflict.
- Al cancelar, repone el stock de las líneas del pedido dentro de una única transacción.
- Si el cambio se completa correctamente, responde 200 OK.

## Reporte de ventas

### GET /api/reportes/ventas

Requiere `autenticar` y el rol `cooperativa`. El reporte se limita al `cooperativaId` del token; si no hay perfil asociado, responde `403 Forbidden`.

Query opcional: `desde` y `hasta`, cada uno en formato `YYYY-MM-DD` o timestamp ISO válido. Los días se consideran completos, en UTC. Si una fecha tiene formato inválido o `desde` es posterior a `hasta`, responde `400 Bad Request`.

Respuesta `200 OK`:

```json
{
  "totalRecaudado": 5000,
  "pedidosPorEstado": { "recibido": 1, "preparado": 0, "entregado": 1, "cancelado": 0 },
  "productos": [
    { "productoId": "uuid", "nombre": "Papa", "cantidadVendida": 2, "subtotal": 5000 }
  ]
}
```

El rango se aplica a `pedido.creadoEn`. `totalRecaudado` suma el total histórico de los pedidos no cancelados; `pedidosPorEstado` cuenta todos los pedidos del rango, incluidos los cancelados. `productos` agrupa detalles de pedidos no cancelados, multiplica cantidad por `precioUnitario` histórico, usa el nombre actual del producto aunque esté inactivo y se ordena por subtotal descendente. Sin pedidos, los totales y conteos son cero y `productos` es `[]`.

Errores esperados: `400 Bad Request` por fechas inválidas o rango invertido; `401 Unauthorized` por falta de autenticación o token inválido/expirado; `403 Forbidden` por rol distinto de cooperativa o perfil cooperativa ausente.

