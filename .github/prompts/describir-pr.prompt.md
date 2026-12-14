---
mode: 'agent'
description: 'Redacta la descripción de un Pull Request a partir de los cambios entre main y HEAD.'
---

Revisá los cambios de la rama actual respecto de `main` ejecutando:

- `git log main..HEAD --oneline`
- `git diff main..HEAD --stat`

Usá únicamente la información comprobable de esas salidas para redactar una descripción de Pull Request en español con estas secciones:

## Qué cambia

## Por qué

## Cómo probarlo

## Riesgos

No inventes archivos, cambios, motivos, pruebas ni riesgos que no estén respaldados por la información disponible. Si los comandos no permiten determinar un dato, indicá que no se puede determinar en lugar de suponerlo. No modifiques archivos ni el estado del repositorio.
