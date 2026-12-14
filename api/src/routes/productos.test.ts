import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { configurarProductosPedidos, reiniciarPedidos } from '../services/pedidos.service.js';

const cooperativaId = '550e8400-e29b-41d4-a716-446655440000';
const otraCooperativaId = '550e8400-e29b-41d4-a716-446655440099';

// Restablece la memoria y carga productos variados para cada prueba del catálogo.
beforeEach(() => {
  reiniciarPedidos();
  configurarProductosPedidos([
    { id: 'producto-activo', cooperativaId, nombre: 'Papa', precio: 10, stock: 5, activo: true },
    { id: 'producto-inactivo', cooperativaId, nombre: 'Quinua inactiva', precio: 20, stock: 0, activo: false },
    { id: 'producto-otra-cooperativa', cooperativaId: otraCooperativaId, nombre: 'Maíz', precio: 30, stock: 4, activo: true },
  ]);
});

describe('GET /api/productos', () => {
  // Verifica que responda los productos activos de la cooperativa indicada.
  it('filtra por cooperativaId y excluye productos inactivos', async () => {
    const respuesta = await request(app).get('/api/productos').query({ cooperativaId });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toHaveLength(1);
    expect(respuesta.body[0]).toMatchObject({
      id: 'producto-activo', cooperativaId, nombre: 'Papa', descripcion: null, precio: 10, stock: 5,
    });
  });

  // Verifica que no exponga productos activos de otras cooperativas ni devuelva inactivos.
  it('devuelve una lista vacía si no hay productos activos de la cooperativa', async () => {
    configurarProductosPedidos([
      { id: 'producto-inactivo', cooperativaId, nombre: 'Quinua inactiva', precio: 20, stock: 0, activo: false },
      { id: 'producto-otra-cooperativa', cooperativaId: otraCooperativaId, nombre: 'Maíz', precio: 30, stock: 4, activo: true },
    ]);
    const respuesta = await request(app).get('/api/productos').query({ cooperativaId });
    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([]);
  });

  // Verifica que la paginación conserve el orden alfabético y el tamaño de página de veinte.
  it('pagina los productos activos luego de filtrar por cooperativa', async () => {
    configurarProductosPedidos(Array.from({ length: 22 }, (_, indice) => ({
      id: `producto-${String(indice).padStart(2, '0')}`, cooperativaId, nombre: `Producto ${String(indice).padStart(2, '0')}`, precio: indice + 1, stock: 1, activo: true,
    })));
    const primera = await request(app).get('/api/productos').query({ cooperativaId });
    const segunda = await request(app).get('/api/productos').query({ cooperativaId, pagina: '2' });

    expect(primera.status).toBe(200);
    expect(primera.body).toHaveLength(20);
    expect(segunda.status).toBe(200);
    expect(segunda.body).toHaveLength(2);
    expect(segunda.body.map((producto: { id: string }) => producto.id)).toEqual(['producto-20', 'producto-21']);
  });

  // Verifica que rechace con 400 cuando se omite el parámetro obligatorio cooperativaId.
  it('responde 400 cuando falta cooperativaId', async () => {
    const respuesta = await request(app).get('/api/productos');
    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'cooperativaId es obligatorio y debe tener formato UUID válido' });
  });

  // Verifica que rechace con 400 cuando cooperativaId no cumple el formato UUID.
  it('responde 400 cuando cooperativaId tiene formato inválido', async () => {
    const respuesta = await request(app).get('/api/productos').query({ cooperativaId: '123-no-es-uuid' });
    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'cooperativaId es obligatorio y debe tener formato UUID válido' });
  });

  // Verifica que rechace con 400 cuando pagina no es un número entero positivo.
  it('responde 400 cuando pagina no es un entero positivo', async () => {
    const respuesta = await request(app).get('/api/productos').query({ cooperativaId, pagina: 'abc' });
    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'pagina debe ser un entero positivo' });
  });

  // Verifica que rechace con 400 cuando pagina es cero o negativo.
  it('responde 400 cuando pagina es cero o negativo', async () => {
    for (const pagina of ['0', '-1']) {
      const respuesta = await request(app).get('/api/productos').query({ cooperativaId, pagina });
      expect(respuesta.status).toBe(400);
      expect(respuesta.body).toEqual({ error: 'pagina debe ser un entero positivo' });
    }
  });
});
