import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { pool } from '../db/pool.js';

export type Rol = 'comprador' | 'cooperativa';
export interface Identidad { usuarioId: string; rol: Rol; cooperativaId: string | null }
export interface UsuarioPublico { id: string; email: string; rol: Rol; cooperativaId: string | null; localidad: string | null }
export interface ResultadoLogin { token: string; usuario: UsuarioPublico }
const hash = (password: string): string => createHash('sha256').update(password).digest('hex');
// Devuelve la identidad del usuario solo cuando coincide el hash o la clave semilla en texto plano.
export async function autenticarUsuario(email: string, password: string): Promise<ResultadoLogin | null> {
  const resultado = await pool.query<{ id: string; email: string; rol: Rol; cooperativaId: string | null; localidad: string | null; passwordHash: string }>('SELECT u.id, u.email, u.rol, u.localidad, c.id AS "cooperativaId", u.password_hash AS "passwordHash" FROM usuario u LEFT JOIN cooperativa c ON c.usuario_id = u.id WHERE u.email = $1', [email]);
  const usuario = resultado.rows[0];
  if (usuario === undefined) return null;
  const guardado = usuario.passwordHash;
  const valido = guardado === password || (() => {
    if (!/^[a-f\d]{64}$/i.test(guardado)) return false;
    const esperado = Buffer.from(hash(password), 'hex');
    const recibido = Buffer.from(guardado, 'hex');
    return esperado.length === recibido.length && timingSafeEqual(esperado, recibido);
  })();
  if (!valido) return null;
  const identidad: Identidad = { usuarioId: usuario.id, rol: usuario.rol, cooperativaId: usuario.cooperativaId };
  return { token: firmarToken(identidad), usuario: { id: usuario.id, email: usuario.email, rol: usuario.rol, cooperativaId: usuario.cooperativaId, localidad: usuario.localidad } };
}
function obtenerAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret === undefined || secret.trim() === '') {
    throw new Error('AUTH_SECRET debe estar configurado para firmar y verificar tokens');
  }
  return secret;
}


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
