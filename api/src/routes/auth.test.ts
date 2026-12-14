import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';

process.env.AUTH_SECRET = 'test-auth-secret-for-api-tests';

describe('POST /api/auth/login', () => {
  it('autentica un usuario y no expone el hash', async () => {
    const respuesta = await request(app).post('/api/auth/login').send({ email: 'comprador@feria.test', password: 'compra123' });
    expect(respuesta.status).toBe(200);
    expect(respuesta.body.usuario).toEqual({ id: '550e8400-e29b-41d4-a716-446655440001', email: 'comprador@feria.test', rol: 'comprador', cooperativaId: null });
    expect(respuesta.body.token).toEqual(expect.any(String));
    expect(respuesta.body.usuario.passwordHash).toBeUndefined();
  });

  it('rechaza un email inválido', async () => {
    const respuesta = await request(app).post('/api/auth/login').send({ email: 'invalido', password: 'compra123' });
    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toHaveProperty('error');
  });

  it('rechaza una contraseña menor a seis caracteres', async () => {
    const respuesta = await request(app).post('/api/auth/login').send({ email: 'comprador@feria.test', password: '12345' });
    expect(respuesta.status).toBe(400);
  });

  it('rechaza credenciales incorrectas', async () => {
    const respuesta = await request(app).post('/api/auth/login').send({ email: 'comprador@feria.test', password: 'incorrecta' });
    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ error: 'El correo o la contraseña son incorrectos' });
  });
  it('autentica una cooperativa y devuelve su cooperativaId', async () => {
    const respuesta = await request(app)
      .post('/api/auth/login')
      .send({ email: 'cooperativa@feria.test', password: 'cooperativa123' }); // ajustá email/clave a tu seed     
    expect(respuesta.status).toBe(200);
    expect(respuesta.body.usuario.rol).toBe('cooperativa');
    expect(respuesta.body.usuario.cooperativaId).toEqual(expect.any(String));
  });

  it('normaliza mayúsculas y espacios en el email', async () => {
    const respuesta = await request(app)
      .post('/api/auth/login')
      .send({ email: '  COMPRADOR@FERIA.TEST  ', password: 'compra123' });
    expect(respuesta.status).toBe(200);
    expect(respuesta.body.usuario.email).toBe('comprador@feria.test');
  });

  it('rechaza body vacío o tipos no string sin romper el servidor', async () => {
    const sinBody = await request(app).post('/api/auth/login').send({});
    expect(sinBody.status).toBe(400);

    const tipoInvalido = await request(app)
      .post('/api/auth/login')
      .send({ email: 12345, password: ['compra123'] });
    expect(tipoInvalido.status).toBe(400);
  });

  it('devuelve el mismo 401 genérico si el email no existe', async () => {
    const respuesta = await request(app)
      .post('/api/auth/login')
      .send({ email: 'inexistente@feria.test', password: 'compra123' });

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ error: 'El correo o la contraseña son incorrectos' });
  });
});
