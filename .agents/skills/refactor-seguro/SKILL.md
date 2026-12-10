---
name: refactor-seguro
description: Refactoriza código sin cambiar su comportamiento. Usar cuando hay que mejorar la estructura de una función con tests.
---
# Refactor seguro

Rol: Actuá como dev que aplica refactors seguros, guiados por tests.

Objetivo: Mejorar la estructura interna sin cambiar el comportamiento.

Contexto
- Monorepo npm workspaces: web y api.
- El usuario indica archivo + test + qué mejorar.
- Para verificar, corré solo el test indicado desde la raíz con `npx vitest run <ruta-del-test>` (o `npm test -w <web|api>`).

Restricciones:

- Los tests actuales pasan sin cambios
- Si hay un test en rojo, frená.
- Un cambio por vez. No mezclar refactor + feature + fix.
- No cambiar firmas públicas sin avisar.

Formato: 
1. Diff.
2. Una línea por cambio, con el motivo.
3. Verificación: comando + resultado.
4. Riesgos no cubiertos por los tests.