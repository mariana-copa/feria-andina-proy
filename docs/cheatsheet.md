# Cheatsheet del Proyecto — Feria Andina

## 1. Comandos del proyecto (npm workspaces)

Ejecutar siempre desde la **raíz del repositorio** (`feria-andina-proy/`):

```bash
# Instalar dependencias en un workspace específico (NO entrar a la carpeta a crear package-lock propios)
npm install <paquete> -w api
npm install <paquete> -w web

# Correr tests (Vitest)
npm test                     # Todos los workspaces
npm test -w api              # Solo backend
npm test -w web              # Solo frontend

# Levantar entorno de desarrollo
npm run dev -w api           # Backend en modo watch (tsx watch src/index.ts)
npm run dev -w web           # Frontend (Vite)

# Verificar tipos sin compilar (TypeScript estricto)
npx tsc --noEmit -p api/tsconfig.json
npx tsc --noEmit -p web/tsconfig.json

# Compilar build de producción
npm run build -w api
npm run build -w web
```
## 2 Los 5 prompts / skills que más usamos
-Ubicados en .agents/skills/ y .github/prompts/:

-nuevo-endpoint — Crea un endpoint completo en /api/src/ respetando las 4 capas (routes, controllers, services, validations), SQL parametrizado y los códigos HTTP del contrato.

-refactor-seguro — Aplica cambios o mejoras en módulos existentes sin romper contratos, tipos ni tests que ya pasan.

-debug-error — Guía paso a paso para diagnosticar errores de runtime, SQL/PostgreSQL o tests fallidos antes de tocar código.

-diseno-feria-andina — Mantiene coherencia visual, estilos con CSS Modules y mensajes claros en español en el frontend (/web).

-describir-pr.prompt.md — Redacta descripciones claras de Pull Requests con resumen de cambios, archivos tocados y cómo probarlo.

## 3. Reglas clave del AGENTS.md
-Monorepo: Un único node_modules y package-lock.json en la raíz (npm workspaces: web y api). Nunca correr npm install dentro de /web o /api por separado.

-TypeScript estricto: Prohibido usar any. Variables y funciones en camelCase; nombres de dominio en español (producto, pedido, cooperativa).

-Comentarios concisos: Una sola línea (// ...) en español encima de cada función, constante, router, slice, hook o thunk exportado/principal. JSDoc breve (/** ... */ con @example) solo para componentes reutilizables de UI en /web.

-Mensajes al usuario: En español, claros y amigables. Sin jerga técnica en inglés ("contraseña" en vez de "password"), indicando qué pasó y qué hacer.

-Tests coubicados: El archivo .test.ts(x) va siempre en la misma carpeta que el código que prueba (ej. Login.tsx y Login.test.tsx).

-Commits: Conventional Commits (feat:, fix:, docs:, test:, chore:).

-Prohibido: Agregar dependencias sin avisar, leer o modificar archivos .env, o cambiar el stack definido.

## 4. Errores típicos de la IA en este proyecto y cómo detectarlos
-Escribe o ejecuta tests aunque no se los pidas: Al generar un cambio, suele crear o correr suites completas sin que lo necesites. Cómo evitarlo: Aclarar explícitamente en el prompt "no crear ni ejecutar tests en esta tarea" cuando solo querés explorar o ajustar un detalle puntual.

-Mezclar cambios de api/ y web/ sin necesidad: Toca archivos fuera del alcance pedido (por ejemplo, estilos o textos). Cómo detectarlo: Revisando git diff antes de aceptar y acotando el prompt con Restricciones.

-Omitir comentarios o meter any: Deja funciones exportadas sin su // ... en español o agrega any para silenciar errores. Cómo detectarlo: Corriendo npx tsc --noEmit en cada workspace y revisando las firmas exportadas.

## 5. Cuándo NO conviene usar la IA
-Para tocar archivos .env o credenciales reales: Por seguridad, las claves (DATABASE_URL, AUTH_SECRET) se gestionan siempre a mano.

-Para instalar librerías sin criterio: Es más rápido y seguro instalar paquetes puntuales manualmente con -w (y además ahorra tokens).

-Para aprobar código o hacer git push sin revisar: Nunca mergear ni subir cambios sin haber corrido tsc --noEmit, npm test y revisado el git diff.

-Para decisiones de producto o negocio: Definir qué datos se muestran, qué flujo le sirve al comprador o qué reglas aplica la cooperativa lo decidimos nosotros antes de pedirle código a la IA.
