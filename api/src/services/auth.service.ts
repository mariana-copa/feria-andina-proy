import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export type Rol = 'comprador' | 'cooperativa';
export interface Identidad { usuarioId: string; rol: Rol; cooperativaId: string | null }
interface UsuarioAlmacen extends Identidad { id: string; email: string; passwordHash: string }
export interface UsuarioPublico { id: string; email: string; rol: Rol; cooperativaId: string | null }
export interface ResultadoLogin { token: string; usuario: UsuarioPublico }

const cooperativaIdSemilla = '550e8400-e29b-41d4-a716-446655440000';
const hash = (password: string): string => createHash('sha256').update(password).digest('hex');
function obtenerAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret === undefined || secret.trim() === '') {
    throw new Error('AUTH_SECRET debe estar configurado para firmar y verificar tokens');
  }
  return secret;
}

const usuarios: UsuarioAlmacen[] = [
  { id: '550e8400-e29b-41d4-a716-446655440001', usuarioId: '550e8400-e29b-41d4-a716-446655440001', email: 'comprador@feria.test', rol: 'comprador', cooperativaId: null, passwordHash: hash('compra123') },
  { id: '550e8400-e29b-41d4-a716-446655440002', usuarioId: '550e8400-e29b-41d4-a716-446655440002', email: 'cooperativa@feria.test', rol: 'cooperativa', cooperativaId: cooperativaIdSemilla, passwordHash: hash('cooperativa123') },
];

// Firma el contenido de identidad como token compacto.
export function firmarToken(identidad: Identidad): string {
  const payload = Buffer.from(JSON.stringify(identidad)).toString('base64url');
  const signature = createHmac('sha256', obtenerAuthSecret()).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

// Verifica la firma y la estructura de un token de autenticación.
export function verificarToken(token: string): Identidad | null {
  const secret = obtenerAuthSecret();
  const partes = token.split('.');
  const payload = partes[0];
  const firma = partes[1];
  if (partes.length !== 2 || payload === undefined || firma === undefined) return null;
  const firmaEsperada = createHmac('sha256', secret).update(payload).digest();
  let firmaRecibida: Buffer;
  try { firmaRecibida = Buffer.from(firma, 'base64url'); } catch { return null; }
  if (firmaRecibida.length !== firmaEsperada.length || !timingSafeEqual(firmaRecibida, firmaEsperada)) return null;
  try {
    const dato: unknown = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (typeof dato !== 'object' || dato === null || !('usuarioId' in dato) || !('rol' in dato) || !('cooperativaId' in dato)) return null;
    const identidad = dato as Record<string, unknown>;
    if (typeof identidad.usuarioId !== 'string' || (identidad.rol !== 'comprador' && identidad.rol !== 'cooperativa') || (identidad.cooperativaId !== null && typeof identidad.cooperativaId !== 'string')) return null;
    return { usuarioId: identidad.usuarioId, rol: identidad.rol, cooperativaId: identidad.cooperativaId };
  } catch { return null; }
}

// Comprueba las credenciales y devuelve solo los datos públicos del usuario.
export function iniciarSesion(email: string, password: string): ResultadoLogin | null {
  const usuario = usuarios.find((elemento) => elemento.email === email);
  const hashIngresado = hash(password);
  if (usuario === undefined) {
    timingSafeEqual(Buffer.from(hashIngresado), Buffer.from(hash('credencial-inexistente')));
    return null;
  }
  const hashGuardado = Buffer.from(usuario.passwordHash, 'hex');
  if (!timingSafeEqual(Buffer.from(hashIngresado, 'hex'), hashGuardado)) return null;
  const identidad: Identidad = { usuarioId: usuario.usuarioId, rol: usuario.rol, cooperativaId: usuario.cooperativaId };
  return { token: firmarToken(identidad), usuario: { id: usuario.id, email: usuario.email, rol: usuario.rol, cooperativaId: usuario.cooperativaId } };
}
