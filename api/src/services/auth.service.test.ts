import { createHmac } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { pool } from '../db/pool.js';
import { autenticarUsuario, firmarToken, verificarToken } from './auth.service.js';

vi.mock('../db/pool.js', () => ({ pool: { query: vi.fn() } }));

const authSecretOriginal = process.env.AUTH_SECRET;
const identidad = { usuarioId: 'usuario-test', rol: 'comprador' as const, cooperativaId: null };

afterEach(() => {
  if (authSecretOriginal === undefined) {
    delete process.env.AUTH_SECRET;
  } else {
    process.env.AUTH_SECRET = authSecretOriginal;
  }
});

describe('configuración del secreto de autenticación', () => {
  it('lanza un error explicativo al firmar si falta AUTH_SECRET', () => {
    delete process.env.AUTH_SECRET;

    expect(() => firmarToken(identidad)).toThrow(/AUTH_SECRET/);
  });

  it('lanza un error explicativo al verificar si falta AUTH_SECRET', () => {
    delete process.env.AUTH_SECRET;

    expect(() => verificarToken('payload.signature')).toThrow(/AUTH_SECRET/);
  });

  it('lanza un error explicativo si AUTH_SECRET está vacío', () => {
    process.env.AUTH_SECRET = ' ';

    expect(() => firmarToken(identidad)).toThrow(/AUTH_SECRET/);
    expect(() => verificarToken('payload.signature')).toThrow(/AUTH_SECRET/);
  });

  it('rechaza tokens firmados con el secreto de desarrollo cuando hay otro secreto configurado', () => {
    process.env.AUTH_SECRET = 'secreto-de-prueba-no-productivo';
    const payload = Buffer.from(JSON.stringify(identidad)).toString('base64url');
    const signature = createHmac('sha256', 'dev-secret').update(payload).digest('base64url');

    expect(verificarToken(`${payload}.${signature}`)).toBeNull();
  });
});

// Comprueba que el inicio de sesión devuelva la localidad del usuario.
describe('inicio de sesión', () => {
  it('consulta y devuelve la localidad del comprador', async () => {
    process.env.AUTH_SECRET = 'secreto-de-prueba';
    vi.mocked(pool.query).mockResolvedValueOnce({ rows: [{ id: 'u1', email: 'persona@feria.test', rol: 'comprador', cooperativaId: null, localidad: 'Tilcara', passwordHash: 'clave123' }], command: 'SELECT', rowCount: 1 } as never);
    await expect(autenticarUsuario('persona@feria.test', 'clave123')).resolves.toMatchObject({ usuario: { localidad: 'Tilcara' } });
    expect(vi.mocked(pool.query).mock.calls[0]?.[0]).toContain('u.localidad');
  });
});
