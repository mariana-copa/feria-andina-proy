## README
- Qué falló al seguirlo en limpio: Los comandos de instalación (`npm install`), copia de `.env.example` y ejecución de tests (`npm test`) funcionaron sin errores, pero la sección "Requisitos previos" del `README.md` indicaba que `package.json` no declaraba `engines` en lugar de especificar las versiones mínimas requeridas de Node.js y npm.
- Qué corregí: Agregué `"engines"` (`node >= 22.0.0`, `npm >= 10.0.0`) al `package.json` raíz y actualicé "Requisitos previos" en `README.md` con las versiones concretas.

## OpenAPI
- Diferencias que encontró la comparación:

Las discrepancias encontradas son solo diferencias con el contrato conceptual inicial docs/api-pedidos.md (que GET /api/productos sea público en lugar de pedir token, y que pedidos.service.ts use memoria en vez de PostgreSQL).

## PR y versión
- PR: link https://github.com/mariana-copa/feria-andina-proy/pull/1
- Versión nueva y por qué (SemVer):`1.1.0` (incremento MINOR desde `1.0.0`). Corresponde un incremento menor porque se incorporan nuevas capacidades documentales y de estandarización (`README.md`, `.env.example`, `docs/openapi.yaml`, `CHANGELOG.md` y declaración de `engines` en `package.json`) de forma retrocompatible, sin introducir cambios que rompan (breaking changes) los endpoints ni los contratos existentes.

## Pipeline
- Corrida en rojo: link: https://github.com/mariana-copa/feria-andina-proy/actions/runs/49320589894/job/151762445132

· qué test rompí: web/src/carrito/calcularTotal.test.ts

- Corrida en verde: link: https://github.com/mariana-copa/feria-andina-proy/actions/runs/49322072400

## Automatizaciones
| Tarea | Script o IA | Por qué |
|---|---|---|
| Verificación integral de tipos (`tsc --noEmit` en `api` y `web`) y ejecución de tests (`vitest`) | Script (`npm run check`) | Es una validación 100 % determinista y repetible que debe dar exactamente el mismo resultado en local y en CI antes de cada commit o PR.|
| Redacción y actualización de la descripción del Pull Request a partir del `git diff` y `git log` | IA (`/describir-pr` en `.github/prompts/describir-pr.prompt.md`) | Requiere interpretar cambios entre commits y sintetizar impacto, pasos de prueba y riesgos en lenguaje natural. |

- Lo que decidí no automatizar: La validación  final del texto generado para el PR, la configuración manual de credenciales locales en `.env` y la aprobación/merge hacia `main`.

