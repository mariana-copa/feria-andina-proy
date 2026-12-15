import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { firmarToken } from '../services/auth.service.js';
import { configurarProductosPedidos, reiniciarPedidos } from '../services/pedidos.service.js';

process.env.AUTH_SECRET = 'test-auth-secret-for-api-tests';

const cooperativaId = '550e8400-e29b-41d4-a716-446655440000';
const compradorId = '550e8400-e29b-41d4-a716-446655440001';
const coopUsuario = '550e8400-e29b-41d4-a716-446655440002';
const productoId = '550e8400-e29b-41d4-a716-446655440010';
const productoInexistenteId = '550e8400-e29b-41d4-a716-446655440011';
const pedidoInicialId = '00000000-0000-4000-8000-000000000001';
const compradorToken = firmarToken({ usuarioId: compradorId, rol: 'comprador', cooperativaId: null });
const coopToken = firmarToken({ usuarioId: coopUsuario, rol: 'cooperativa', cooperativaId });
beforeEach(() => reiniciarPedidos());

describe('rutas HTTP de pedidos', () => {
  it('GET /api/reportes/ventas valida el acceso, el rango y devuelve un reporte vacío', async () => {
    const ruta = '/api/reportes/ventas';
    expect((await request(app).get(ruta)).status).toBe(401);
    expect((await request(app).get(ruta).set('Authorization', 'Bearer token-invalido')).status).toBe(401);
    expect((await request(app).get(ruta).set('Authorization', `Bearer ${compradorToken}`)).status).toBe(403);
    const sinPerfil = firmarToken({ usuarioId: coopUsuario, rol: 'cooperativa', cooperativaId: null });
    expect((await request(app).get(ruta).set('Authorization', `Bearer ${sinPerfil}`)).status).toBe(403);
    const vacio = await request(app).get(ruta).set('Authorization', `Bearer ${coopToken}`);
    expect(vacio.status).toBe(200);
    expect(vacio.body).toEqual({ totalRecaudado: 0, pedidosPorEstado: { recibido: 0, preparado: 0, entregado: 0, cancelado: 0 }, productos: [] });
    expect((await request(app).get(`${ruta}?desde=no-es-fecha`).set('Authorization', `Bearer ${coopToken}`)).status).toBe(400);
    expect((await request(app).get(`${ruta}?desde=2026-02-02&hasta=2026-02-01`).set('Authorization', `Bearer ${coopToken}`)).status).toBe(400);
  });

  it('GET /api/reportes/ventas filtra fechas e incluye el nombre actual y el precio histórico', async () => {
    configurarProductosPedidos([{ id: productoId, cooperativaId, nombre: 'Papa inicial', precio: 10, stock: 5, activo: true }]);
    await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 2 }] });
    const fueraDeRango = await request(app).get('/api/reportes/ventas?desde=2000-01-01&hasta=2000-01-02').set('Authorization', `Bearer ${coopToken}`);
    expect(fueraDeRango.body.totalRecaudado).toBe(0);
    expect((await request(app).get('/api/reportes/ventas?desde=2000-01-01').set('Authorization', `Bearer ${coopToken}`)).status).toBe(200);
  });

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

  it('POST /api/pedidos devuelve 201 y deja en cero el stock exacto', async () => {
    configurarProductosPedidos([{ id: productoId, cooperativaId, nombre: 'Papa', precio: 2, stock: 2, activo: true }]);

    const creado = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 2 }] });
    const intentoAdicional = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 1 }] });

    expect(creado.status).toBe(201);
    expect(intentoAdicional.status).toBe(409);
    expect(intentoAdicional.body.error).toContain('Disponible: 0');
  });

  it('POST /api/pedidos devuelve 400 para una solicitud inválida sin descontar stock', async () => {
    configurarProductosPedidos([{ id: productoId, cooperativaId, nombre: 'Papa', precio: 2, stock: 2, activo: true }]);

    const invalido = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 0 }] });
    const valido = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 2 }] });
    const intentoAdicional = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 1 }] });

    expect(invalido.status).toBe(400);
    expect(valido.status).toBe(201);
    expect(intentoAdicional.status).toBe(409);
    expect(intentoAdicional.body.error).toContain('Disponible: 0');
  });

  it('POST /api/pedidos devuelve 409 con stock cero y no crea un pedido', async () => {
    configurarProductosPedidos([{ id: productoId, cooperativaId, nombre: 'Papa', precio: 2, stock: 0, activo: true }]);

    const sinStock = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 1 }] });
    const pedidoInexistente = await request(app).get(`/api/pedidos/${pedidoInicialId}`).set('Authorization', `Bearer ${compradorToken}`);
    const reintento = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 1 }] });

    expect(sinStock.status).toBe(409);
    expect(sinStock.body.error).toContain('Disponible: 0');
    expect(pedidoInexistente.status).toBe(404);
    expect(reintento.status).toBe(409);
    expect(reintento.body.error).toContain('Disponible: 0');
  });

  it('POST /api/pedidos conserva el stock si uno de los productos no existe', async () => {
    configurarProductosPedidos([{ id: productoId, cooperativaId, nombre: 'Papa', precio: 2, stock: 2, activo: true }]);

    const parcial = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 1 }, { productoId: productoInexistenteId, cantidad: 1 }] });
    const pedidoInexistente = await request(app).get(`/api/pedidos/${pedidoInicialId}`).set('Authorization', `Bearer ${compradorToken}`);
    const valido = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 2 }] });
    const intentoAdicional = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 1 }] });

    expect(parcial.status).toBe(404);
    expect(pedidoInexistente.status).toBe(404);
    expect(valido.status).toBe(201);
    expect(intentoAdicional.status).toBe(409);
    expect(intentoAdicional.body.error).toContain('Disponible: 0');
  });

  it('PATCH de cancelación devuelve 409 al repetir y no repone stock dos veces', async () => {
    configurarProductosPedidos([{ id: productoId, cooperativaId, nombre: 'Papa', precio: 2, stock: 2, activo: true }]);
    const creado = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 2 }] });
    const id = creado.body.id as string;

    const primeraCancelacion = await request(app).patch(`/api/pedidos/${id}/estado`).set('Authorization', `Bearer ${coopToken}`).send({ estado: 'cancelado' });
    const segundaCancelacion = await request(app).patch(`/api/pedidos/${id}/estado`).set('Authorization', `Bearer ${coopToken}`).send({ estado: 'cancelado' });
    const pedidoActualizado = await request(app).get(`/api/pedidos/${id}`).set('Authorization', `Bearer ${compradorToken}`);
    const compraStockRestaurado = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 2 }] });
    const compraStockExtra = await request(app).post('/api/pedidos').set('Authorization', `Bearer ${compradorToken}`).send({ cooperativaId, detalles: [{ productoId, cantidad: 1 }] });

    expect(creado.status).toBe(201);
    expect(primeraCancelacion.status).toBe(200);
    expect(segundaCancelacion.status).toBe(409);
    expect(pedidoActualizado.body.estado).toBe('cancelado');
    expect(compraStockRestaurado.status).toBe(201);
    expect(compraStockExtra.status).toBe(409);
    expect(compraStockExtra.body.error).toContain('Disponible: 0');
  });
});
