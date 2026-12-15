import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';

// Comprueba que las rutas de pedidos rechacen solicitudes sin autenticación.
describe('rutas de pedidos', () => {
  it('protege pedidos y reportes sin consultar PostgreSQL', async () => {
    expect((await request(app).get('/api/pedidos')).status).toBe(401);
    expect((await request(app).post('/api/pedidos').send({})).status).toBe(401);
    expect((await request(app).get('/api/reportes/ventas')).status).toBe(401);
  });
});
