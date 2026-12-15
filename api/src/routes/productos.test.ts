import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { listarProductos } from '../services/productos.service.js';
import { app } from '../app.js';

vi.mock('../services/productos.service.js', () => ({ listarProductos: vi.fn(), listarProductosPropios: vi.fn(), crearProducto: vi.fn(), editarProducto: vi.fn(), ErrorProducto: class ErrorProducto extends Error {} }));
const listar = vi.mocked(listarProductos);

// Comprueba validaciones públicas del catálogo sin acceder a PostgreSQL.
describe('ruta del catálogo de productos', () => {
  beforeEach(() => vi.resetAllMocks());

  it('devuelve productos activos de todas las cooperativas sin filtro', async () => {
    listar.mockResolvedValue([]);
    const respuesta = await request(app).get('/api/productos');
    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([]);
    expect(listar).toHaveBeenCalledWith(undefined, 1);
  });

  it('devuelve productos filtrados por cooperativaId válido', async () => {
    listar.mockResolvedValue([]);
    const respuesta = await request(app).get('/api/productos?cooperativaId=550e8400-e29b-41d4-a716-446655440000');
    expect(respuesta.status).toBe(200);
    expect(listar).toHaveBeenCalledWith('550e8400-e29b-41d4-a716-446655440000', 1);
  });

  it('rechaza cooperativaId inválido', async () => {
    const respuesta = await request(app).get('/api/productos?cooperativaId=invalido');
    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'cooperativaId debe tener formato UUID válido' });
    expect(listar).not.toHaveBeenCalled();
  });
});
