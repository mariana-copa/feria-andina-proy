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