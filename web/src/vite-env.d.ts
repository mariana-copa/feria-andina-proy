/// <reference types="vite/client" />

declare module "*.module.css" {
  const estilos: Record<string, string>;
  export default estilos;
}
