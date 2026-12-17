# Feria Andina

## Descripción del proyecto

Feria Andina es una aplicación para consultar productos y gestionar pedidos entre compradores y cooperativas. El monorepo contiene una API y una aplicación web.

## Stack tecnológico

- **Monorepo:** npm Workspaces.
- **API:** Node.js, Express, TypeScript, PostgreSQL (`pg`) y Vitest.
- **Web:** React, TypeScript, Redux Toolkit, Vite y Vitest.

## Estructura del monorepo

```text
.
├── api/
│   └── src/
│       ├── controllers/
│       ├── db/
│       ├── middlewares/
│       ├── routes/
│       ├── services/
│       └── validations/
├── docs/
├── web/
│   ├── public/
│   └── src/
├── package.json
└── package-lock.json
```

Los workspaces declarados en el `package.json` raíz se llaman `web` y `api`.

## Requisitos previos

- node >= 22.0.0 y npm >= 10.0.0   instalados.
- Una instancia de PostgreSQL para las operaciones de la API que acceden a la base de datos.

## Instalación paso a paso

Desde la raíz del repositorio:

1. Instalar las dependencias de ambos workspaces:
   ```bash
   npm install
   ```
2. Crear el archivo local de variables de entorno a partir del ejemplo:
   ```bash
   cp .env.example .env
   ```
3. Editar `.env` con la URL de una base PostgreSQL disponible y un secreto local para la autenticación. No subir `.env` al repositorio.

## Base de datos y configuración inicial

La API utiliza **PostgreSQL** (recomendado en la nube con **Neon**, ya que la conexión en `api/src/db/pool.ts` habilita SSL cuando se define `DATABASE_URL`). Por seguridad, el archivo `.env` no se incluye en el repositorio.

### 1. Variables de entorno (`.env`)
Copiá el archivo de ejemplo en la raíz o en `api/` según cómo corras tu entorno y reemplazá los valores por los de tu base de datos:

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto de escucha de la API. Si no se define, usa `3000`. |
| `DATABASE_URL` | URL de conexión a PostgreSQL (local o en la nube). |
| `AUTH_SECRET` | Secreto requerido para firmar y verificar tokens de autenticación. El valor del ejemplo es solo para desarrollo local. |

### 2. Creación de tablas y datos semilla (32 productos)
Los scripts SQL se ejecutan **manualmente una sola vez** sobre una base vacía (no tienen script en `api/package.json`):

* **En Neon (en la nube):** abrí tu proyecto → pestaña **SQL Editor** → pegá y ejecutá primero el contenido de `api/db/schema.sql` y luego `api/db/seed.sql`.
* **En local con `psql`:**
  ```bash
  psql "$DATABASE_URL" -f api/db/schema.sql
  psql "$DATABASE_URL" -f api/db/seed.sql

## Configuración de variables de entorno (`.env.example`)

La API carga las variables desde `.env`. El archivo `.env.example` contiene valores de ejemplo; reemplazá los valores de conexión por los de tu entorno:

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto de escucha de la API. Si no se define, usa `3000`. |
| `DATABASE_URL` | URL de conexión a PostgreSQL. |
| `AUTH_SECRET` | Secreto requerido para firmar y verificar tokens. Debe estar configurado para usar la autenticación y correr los tests. El valor del ejemplo es solo local y no es adecuado para producción. |

Usá un secreto aleatorio y privado para cada entorno; no reutilices el valor de ejemplo en producción.

## Ejecución en desarrollo (`api` y `web`)

Abrí dos terminales desde la raíz del repositorio.

En la primera, iniciá la API:

```bash
npm run dev -w api
```

La API escucha en el puerto `3000` por defecto. En la segunda, iniciá la aplicación web:

```bash
npm run dev -w web
```

Vite configura un proxy para las solicitudes `/api` hacia `http://localhost:3000`.

## Acceso al sistema (usuarios de prueba)
En esta versión, el registro público de usuarios no está habilitado: solo se puede ingresar con las cuentas previamente cargadas mediante api/db/seed.sql.

Compradores
|Email|Contraseña	|Localidad|
| --- | --- | --- |
|sol@feria.test|sol123|Sin asignar
|luz@feria.test|luz123|Tilcara, Jujuy
|juan@feria.test|juan123|San Salvador de Jujuy, Jujuy

Cooperativas
|Cooperativa|Email|Contraseña	|Localidad|
|--- | --- | --- | --- |
|CAUQUEVA|cauqueva@feria.test	|cauqueva123|Maimará, Jujuy|
|Cooperativa P.U.N.H.A.|punha@feria.test|punha123|Abra Pampa, Jujuy|
|Cooperativa |El Churqui|churqui@feria.test|churqui123|Tilcara, Jujuy|

## Ejecución de tests

Ejecutá todos los tests desde la raíz:

```bash
npm test
```

Para ejecutar los tests de un workspace específico:

```bash
npm test -w api
npm test -w web
```

`AUTH_SECRET` debe estar definido en el entorno de ejecución de los tests, por ejemplo, al copiar `.env.example` a `.env`.

## Documentación de referencia (`docs/`)

- [`docs/api-pedidos.md`](docs/api-pedidos.md): contrato y referencia de la API de pedidos.
- [`docs/bitacora.md`](docs/bitacora.md) y [`docs/bitacora-m2.md`](docs/bitacora-m2.md), [`docs/bitacora-m3.md`](docs/bitacora-m3.md), [`docs/bitacora-m4.md`](docs/bitacora-m4.md): bitácoras del proyecto.
- [`docs/cheatsheet.md`](docs/cheatsheet.md): hoja de referencia.
- [`docs/impacto.md`](docs/impacto.md): documentación de impacto de uso de la IA.
