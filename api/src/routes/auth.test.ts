import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';

// Valida rechazos tempranos del inicio de sesión sin consultar la base de datos.
describe('ruta de inicio de sesión', () => {
  it('rechaza entradas inválidas antes de consultar PostgreSQL', async () => {
    expect((await request(app).post('/api/auth/login').send({})).status).toBe(400);
    expect((await request(app).post('/api/auth/login').send({ email: 'no-es-correo', password: '123456' })).status).toBe(400);
    expect((await request(app).post('/api/auth/login').send({ email: 'persona@feria.test', password: '12345' })).status).toBe(400);
  });
});
