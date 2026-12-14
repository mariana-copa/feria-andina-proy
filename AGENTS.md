# Feria Andina . Instrucciones para agentes de IA

## Stack y estructura
- Monorepo gestionado con npm workspaces (web y api). Un único node_modules y package-lock.json en la raíz.
- Front: React + TypeScript + Redux Toolkit + Vitest (workspace web, carpeta /web).
- Back y endpoints: Node + Express + PostgreSQL + Vitest (workspace api, carpeta /api, rutas en /api/src/routes).

## Comandos
Ejecutar siempre desde la raíz usando la bandera -w:
- Instalar dependencia en front: npm install <paquete> -w web
- Instalar dependencia en back: npm install <paquete> -w api
- Correr todos los tests: npm test
- Correr tests de front: npm test -w web
- Correr tests de back: npm test -w api
- Verificar tipos: npx tsc --noEmit -p web/tsconfig.json y npx tsc --noEmit -p api/tsconfig.json

## Convenciones
- TypeScript estricto: no usar `any`.
- Nombres del dominio en español: producto, pedido, cooperativa.
- Commits con Conventional Commits (feat:, fix:, docs:, test:, chore:).
- Variables y funciones en camelCase: `precioTotal`, `crearPedido`.
- Comentarios en español y concisos: usar un comentario breve de una sola línea (`// ...`) encima de cada función, constante, router, slice, hook o thunk exportado/principal, y reservar JSDoc breve (`/** ... */` con `@example`) únicamente para componentes reutilizables de UI en `/web`; evitar bloques largos o comentarios obvios línea por línea.
- Mensajes para el usuario en español, claros y amigables:
    - No usar términos técnicos en inglés, usar "contraseña" en vez de "password"
    - Decir qué pasó y qué tiene que hacer el usuario. Ej: "La contraseña es incorrecta, intentá de nuevo"
- Tests coubicados: el test va al lado del archivo que prueba. Ej: `Login.tsx` y `Login.test.tsx` en la misma carpeta `web/src/autenticacion/`

## No hacer
- No ejecutar npm install dentro de /web o /api por separado (usar -w desde la raíz).
- No agregar dependencias nuevas sin avisar.
- No leer ni modificar archivos .env.
- No cambiar el stack.