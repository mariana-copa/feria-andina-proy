---
name: describir-pr
description: 'Redacta la descripción de un Pull Request a partir de los cambios entre main y HEAD.'
---

Revisá los cambios de la rama actual respecto de `main` ejecutando:

- `git log main..HEAD --oneline`
- `git diff main..HEAD --stat`
- `git diff main..HEAD` (para analizar la lógica modificada y detectar efectos secundarios reales)

Usá únicamente la información comprobable en esos comandos para redactar una descripción de Pull Request en español con estas secciones:

## Qué cambia

## Por qué

## Cómo probarlo

## Riesgos

Reglas estrictas para cada sección:
- **Qué cambia / Por qué:** Resumí las funcionalidades y motivaciones a partir de los commits y el código modificado, sin listar estadísticas de líneas ni enumerar cada archivo uno por uno.
- **Cómo probarlo:** Indicá comandos concretos de verificación (`npm test`, etc.) y pasos reproducibles en la interfaz o endpoints afectados según el diff.
- **Riesgos:** Señalá únicamente limitaciones técnicas, dependencias entre módulos o casos borde reales visibles en el código cambiado (por ejemplo: estados que no se invalidan entre slices, filtros paginados o incompletos, manejo de zonas horarias, endpoints pendientes). Prohibido incluir conteos de líneas agregadas/eliminadas o frases genéricas como "no se puede determinar el impacto". Si no hay riesgos técnicos relevantes en el diff, indicá "Sin riesgos técnicos identificados fuera del alcance probado".
- No inventes archivos, funcionalidades ni pruebas que no estén en el diff. No modifiques archivos ni el estado del repositorio.