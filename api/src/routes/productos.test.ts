import { afterEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

// Crea un mock de pool.query antes de importar la app para aislar la base de datos.
const query = vi.hoisted(() => vi.fn());
vi.mock('../db/pool.js', () => ({ pool: { query } }));

import { app } from '../app.js';

// Limpia el historial de llamadas del mock después de cada test.
afterEach(() => query.mockReset());

describe('GET /api/productos', () => {
  // Verifica que con un cooperativaId válido devuelva 200 y convierta precio a number y campos a camelCase.
  it('responde 200 con productos de la cooperativa', async () => {
    query.mockResolvedValue({
      rows: [
        {
          id: 'p1',
          cooperativa_id: '550e8400-e29b-41d4-a716-446655440000',
          nombre: 'Papa',
          descripcion: null,
          precio: '10.00',
          stock: 5,
        },
      ],
    });
    const respuesta = await request(app)
      .get('/api/productos')
      .query({ cooperativaId: '550e8400-e29b-41d4-a716-446655440000' });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([
      {
        id: 'p1',
        cooperativaId: '550e8400-e29b-41d4-a716-446655440000',
        nombre: 'Papa',
        descripcion: null,
        precio: 10,
        stock: 5,
      },
    ]);
  });

  // Verifica que devuelva 200 con arreglo vacío cuando la cooperativa no tiene productos activos.
  it('responde 200 con lista vacía cuando no hay productos activos', async () => {
    query.mockResolvedValue({ rows: [] });
    const respuesta = await request(app)
      .get('/api/productos')
      .query({ cooperativaId: '550e8400-e29b-41d4-a716-446655440000' });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([]);
  });

  // Verifica que pase el número de página solicitado a la consulta SQL cuando se envía pagina.
  it('envía el parámetro pagina correctamente al servicio', async () => {
    query.mockResolvedValue({ rows: [] });
    const cooperativaId = '550e8400-e29b-41d4-a716-446655440000';
    const respuesta = await request(app)
      .get('/api/productos')
      .query({ cooperativaId, pagina: '2' });

    expect(respuesta.status).toBe(200);
    expect(query).toHaveBeenCalledWith(expect.any(String), [cooperativaId, 2]);
  });

  // Verifica que rechace con 400 cuando se omite el parámetro obligatorio cooperativaId.
  it('responde 400 cuando falta cooperativaId', async () => {
    const respuesta = await request(app).get('/api/productos');
    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({
      error: 'cooperativaId es obligatorio y debe tener formato UUID válido',
    });
  });

  // Verifica que rechace con 400 cuando cooperativaId no cumple el formato UUID.
  it('responde 400 cuando cooperativaId tiene formato inválido', async () => {
    const respuesta = await request(app)
      .get('/api/productos')
      .query({ cooperativaId: '123-no-es-uuid' });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({
      error: 'cooperativaId es obligatorio y debe tener formato UUID válido',
    });
  });

  // Verifica que rechace con 400 cuando pagina no es un número entero positivo.
  it('responde 400 cuando pagina no es un entero positivo', async () => {
    const respuesta = await request(app)
      .get('/api/productos')
      .query({ cooperativaId: '550e8400-e29b-41d4-a716-446655440000', pagina: 'abc' });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'pagina debe ser un entero positivo' });
  });

  // Verifica que rechace con 400 cuando pagina es cero o negativo.
  it('responde 400 cuando pagina es cero', async () => {
    const respuesta = await request(app)
      .get('/api/productos')
      .query({ cooperativaId: '550e8400-e29b-41d4-a716-446655440000', pagina: '0' });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'pagina debe ser un entero positivo' });
  });
});