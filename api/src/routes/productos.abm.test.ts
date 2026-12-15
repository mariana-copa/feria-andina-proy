import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';

// Comprueba que el ABM requiera identidad autenticada.
describe('ABM de productos', () => {
  it('rechaza operaciones sin autenticación', async () => {
    expect((await request(app).get('/api/productos/mios')).status).toBe(401);
    expect((await request(app).post('/api/productos').send({})).status).toBe(401);
  });
});
