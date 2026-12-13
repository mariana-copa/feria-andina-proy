import { beforeEach, describe, expect, it, vi } from 'vitest';

const query = vi.hoisted(() => vi.fn());
vi.mock('../db/pool.js', () => ({ pool: { query } }));

import { listarProductos } from './productos.service.js';

describe('listarProductos', () => {
  beforeEach(() => query.mockReset());

  it('consulta con filtros y parámetros y convierte precio a number', async () => {
    query.mockResolvedValue({ rows: [{ id: 'p1', cooperativa_id: 'c1', nombre: 'A', descripcion: null, precio: '12.50', stock: 3 }] });
    await expect(listarProductos('c1', 2)).resolves.toEqual([
      { id: 'p1', cooperativaId: 'c1', nombre: 'A', descripcion: null, precio: 12.5, stock: 3 },
    ]);
    expect(query).toHaveBeenCalledWith(expect.stringContaining('ORDER BY nombre ASC, id ASC'), ['c1', 2]);
    expect(query.mock.calls[0]?.[0]).toContain('LIMIT 20 OFFSET ($2 - 1) * 20');
  });
});
