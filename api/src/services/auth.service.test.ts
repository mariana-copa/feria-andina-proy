import { createHmac } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { firmarToken, verificarToken } from './auth.service.js';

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
