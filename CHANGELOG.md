# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/)
y este proyecto se ajusta a [Semantic Versioning](https://semver.org/lang/es/).

## [Sin publicar]

## [1.1.0] - 2026-12-14

### Agregado

- README con descripción del proyecto, estructura, requisitos, instalación y ejecución.
- Archivo `.env.example` con configuración de puerto, base de datos y secreto de autenticación.
- Especificación OpenAPI 3.0 para los recursos de productos y pedidos.
- Bitácoras y registros documentales del proyecto.
- Archivo `CHANGELOG.md` para registrar las versiones del proyecto.

### Cambiado

- Declaración de los requisitos de Node.js `>=22.0.0` y npm `>=10.0.0` en `package.json` y README.
- Actualización de la especificación OpenAPI y de la documentación de referencia del proyecto.

## [1.0.0] - 2026-12-13

### Agregado

- Pantalla de inicio de sesión, estado de autenticación con Redux y conexión con la aplicación.
- Catálogo con datos iniciales, diseño de tarjetas y filtros de productos.
- Carrito de compras y envío de pedidos.
- Gestión de pedidos mediante la API, incluyendo creación, consulta y actualización de estado.
- Validaciones y pruebas de rutas, servicios y controladores para autenticación y pedidos.
- Pruebas unitarias y de rutas para el catálogo y el carrito.
- Casos límite para el control de stock.

### Cambiado

- Mejora de la interfaz de usuario y de las convenciones de comentarios.
- Unificación de la búsqueda y validación de pedidos.
- Extracción de la lógica que valida las transiciones de estado de los pedidos.
- Configuración del entorno para generar informes de cobertura de pruebas.

### Corregido

- Eliminación del secreto de desarrollo alternativo para evitar el uso inseguro de credenciales.
- Mensajes de error de inicio de sesión más claros y en español.
