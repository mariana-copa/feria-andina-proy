import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { firmarToken } from '../services/auth.service.js';
import { configurarProductosPedidos, reiniciarPedidos } from '../services/pedidos.service.js';

process.env.AUTH_SECRET = 'test-auth-secret-for-productos';
const coop = '550e8400-e29b-41d4-a716-446655440000';
const otraCoop = '550e8400-e29b-41d4-a716-446655440099';
const productoId = '550e8400-e29b-41d4-a716-446655440010';
const token = firmarToken({ usuarioId: 'coop-u', rol: 'cooperativa', cooperativaId: coop });
const tokenAjeno = firmarToken({ usuarioId: 'otra-u', rol: 'cooperativa', cooperativaId: otraCoop });
const comprador = firmarToken({ usuarioId: 'comprador', rol: 'comprador', cooperativaId: null });
beforeEach(() => { reiniciarPedidos(); configurarProductosPedidos([{ id: productoId, cooperativaId: coop, nombre: 'Papa', precio: 10, stock: 5, activo: true }]); });

describe('ABM de productos', () => {
  it('protege las rutas con autenticación y rol cooperativa', async () => {
    expect((await request(app).get('/api/productos/mios')).status).toBe(401);
    expect((await request(app).get('/api/productos/mios').set('Authorization', 'Bearer invalido')).status).toBe(401);
    expect((await request(app).post('/api/productos').set('Authorization', `Bearer ${comprador}`).send({})).status).toBe(403);
  });

  it('crea un producto y lista propios activos e inactivos', async () => {
    const alta = await request(app).post('/api/productos').set('Authorization', `Bearer ${token}`).send({ nombre: 'Quinua', precio: 25, stock: 2, descripcion: null, imagenUrl: null });
    expect(alta.status).toBe(201); expect(alta.body).toMatchObject({ cooperativaId: coop, activo: true, nombre: 'Quinua' }); expect(alta.body.id).toEqual(expect.any(String));
    await request(app).patch(`/api/productos/${productoId}`).set('Authorization', `Bearer ${token}`).send({ activo: false });
    const lista = await request(app).get('/api/productos/mios').set('Authorization', `Bearer ${token}`);
    expect(lista.status).toBe(200); expect(lista.body).toHaveLength(2); expect(lista.body.find((p: { id: string }) => p.id === productoId).activo).toBe(false);
  });

  it('edita parcialmente y refleja precio y stock en pedidos', async () => {
    const editado = await request(app).patch(`/api/productos/${productoId}`).set('Authorization', `Bearer ${token}`).send({ nombre: 'Papa corregida', descripcion: 'Andina', precio: 12, stock: 4, imagenUrl: 'https://ejemplo.test/papa.png' });
    expect(editado.status).toBe(200); expect(editado.body).toMatchObject({ nombre: 'Papa corregida', descripcion: 'Andina', precio: 12, stock: 4, imagenUrl: 'https://ejemplo.test/papa.png' });
    const compra = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${comprador}`).send({ cooperativaId: coop, detalles: [{ productoId, cantidad: 2 }] });
    expect(compra.status).toBe(201); expect(compra.body.total).toBe(24);
  });

  it('rechaza campos inválidos, cuerpo vacío, UUID inválido y producto ajeno o inexistente', async () => {
    const base = request(app).post('/api/productos').set('Authorization', `Bearer ${token}`);
    for (const body of [{ nombre: '', precio: 1, stock: 0 }, { nombre: 'X', precio: 0, stock: 0 }, { nombre: 'X', precio: 1, stock: -1 }, { nombre: 'X', precio: 1, stock: 1.2 }]) expect((await base.send(body)).status).toBe(400);
    expect((await request(app).patch(`/api/productos/${productoId}`).set('Authorization', `Bearer ${token}`).send({ desconocido: true })).status).toBe(400);
    expect((await request(app).patch('/api/productos/no-uuid').set('Authorization', `Bearer ${token}`).send({ activo: false })).status).toBe(400);
    expect((await request(app).patch('/api/productos/550e8400-e29b-41d4-a716-446655440099').set('Authorization', `Bearer ${token}`).send({ activo: false })).status).toBe(404);
    expect((await request(app).patch(`/api/productos/${productoId}`).set('Authorization', `Bearer ${tokenAjeno}`).send({ activo: false })).status).toBe(403);
  });

  it('impide pedir un producto con baja lógica', async () => {
    await request(app).patch(`/api/productos/${productoId}`).set('Authorization', `Bearer ${token}`).send({ activo: false });
    const compra = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${comprador}`).send({ cooperativaId: coop, detalles: [{ productoId, cantidad: 1 }] });
    expect(compra.status).toBe(422);
  });
});
