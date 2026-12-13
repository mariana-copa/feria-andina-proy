import { afterEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { firmarToken } from '../services/auth.service.js';
import { configurarProductosPedidos, reiniciarPedidos } from '../services/pedidos.service.js';

const cooperativaId = '550e8400-e29b-41d4-a716-446655440000';
const compradorId = '550e8400-e29b-41d4-a716-446655440001';
const coopUsuario = '550e8400-e29b-41d4-a716-446655440002';
const productoId = '550e8400-e29b-41d4-a716-446655440010';
const compradorToken = firmarToken({ usuarioId: compradorId, rol: 'comprador', cooperativaId: null });
const coopToken = firmarToken({ usuarioId: coopUsuario, rol: 'cooperativa', cooperativaId });
afterEach(() => reiniciarPedidos());

describe('rutas HTTP de pedidos', () => {
  it('protege rutas y valida roles y datos', async () => {
    expect((await request(app).post('/api/pedidos').send({})).status).toBe(401);
    expect((await request(app).post('/api/pedidos').set('Authorization', `Bearer ${coopToken}`).send({})).status).toBe(403);
    expect((await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({})).status).toBe(400);
    expect((await request(app).get('/api/pedidos/no-uuid').set('Authorization', `Bearer ${compradorToken}`)).status).toBe(400);
  });

  it('crea, consulta, cambia estado y devuelve stock al cancelar', async () => {
    configurarProductosPedidos([{ id: productoId, cooperativaId, nombre: 'Papa', precio: 2500, stock: 3, activo: true }]);
    const creado = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 2 }] });
    expect(creado.status).toBe(201); expect(creado.body.total).toBe(5000);
    const id = creado.body.id as string;
    expect((await request(app).get(`/api/pedidos/${id}`).set('Authorization', `Bearer ${compradorToken}`)).status).toBe(200);
    expect((await request(app).patch(`/api/pedidos/${id}/estado`).set('Authorization', `Bearer ${coopToken}`).send({ estado: 'preparado' })).status).toBe(200);
    expect((await request(app).patch(`/api/pedidos/${id}/estado`).set('Authorization', `Bearer ${coopToken}`).send({ estado: 'cancelado' })).status).toBe(200);
    const segundo = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 3 }] });
    expect(segundo.status).toBe(201);
  });

  it('rechaza cooperativa no destinataria y transiciones no permitidas', async () => {
    configurarProductosPedidos([{ id: productoId, cooperativaId, nombre: 'Papa', precio: 1, stock: 1, activo: true }]);
    const creado = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 1 }] });
    const id = creado.body.id as string;
    const otraCoop = firmarToken({ usuarioId: coopUsuario, rol: 'cooperativa', cooperativaId: '550e8400-e29b-41d4-a716-446655440099' });
    expect((await request(app).get(`/api/pedidos/${id}`).set('Authorization', `Bearer ${otraCoop}`)).status).toBe(403);
    expect((await request(app).patch(`/api/pedidos/${id}/estado`).set('Authorization', `Bearer ${coopToken}`).send({ estado: 'entregado' })).status).toBe(409);
  });
});
