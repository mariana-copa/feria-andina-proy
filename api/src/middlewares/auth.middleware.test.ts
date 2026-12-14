import express from 'express';
import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { autenticar, autorizarRol } from './auth.middleware.js';
import { firmarToken } from '../services/auth.service.js';

process.env.AUTH_SECRET = 'test-auth-secret-for-api-tests';

const appTest = express();
appTest.get('/privado', autenticar, (_req, res) => res.status(200).json({ ok: true }));
appTest.get('/cooperativa', autenticar, autorizarRol('cooperativa'), (_req, res) => res.status(200).json({ ok: true }));

describe('middlewares de autenticación', () => {
  it.each([undefined, 'Bearer token-alterado'])('responde 401 sin un token válido', async (authorization) => {
    const llamada = request(appTest).get('/privado');
    const respuesta = authorization === undefined ? await llamada : await llamada.set('Authorization', authorization);
    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ error: 'No autenticado' });
  });

  it('responde 403 si comprador accede a una ruta de cooperativa', async () => {
    const token = firmarToken({ usuarioId: 'id-comprador', rol: 'comprador', cooperativaId: null });
    const respuesta = await request(appTest).get('/cooperativa').set('Authorization', `Bearer ${token}`);
    expect(respuesta.status).toBe(403);
    expect(respuesta.body).toHaveProperty('error');
  });
});
