import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pool } from '../db/pool.js';
import { listarProductos, editarProducto } from './productos.service.js';

vi.mock('../db/pool.js', () => ({ pool: { query: vi.fn() } }));
const consulta = vi.mocked(pool.query);
// Verifica que la lectura use parámetros y convierta el precio de PostgreSQL.
describe('servicio de productos PostgreSQL', () => {
  beforeEach(() => vi.resetAllMocks());
  it('lista productos con mapeo camelCase y precio numérico', async () => {
    consulta.mockResolvedValueOnce({ rows: [{ id: 'p', cooperativaId: 'c', cooperativaNombre: 'CAUQUEVA', cooperativaLocalidad: 'Maimará', nombre: 'Papa', descripcion: 'Papa cultivada en la Quebrada.', precio: '12.50', stock: 2, imagenUrl: null, activo: true }], command: 'SELECT', rowCount: 1 } as never);
    await expect(listarProductos('c', 2)).resolves.toMatchObject([{ precio: 12.5, cooperativaId: 'c', cooperativaNombre: 'CAUQUEVA', cooperativaLocalidad: 'Maimará', descripcion: 'Papa cultivada en la Quebrada.' }]);
    expect(consulta.mock.calls[0]?.[1]).toEqual(['c', 20, 20]);
    expect(consulta.mock.calls[0]?.[0]).toContain('JOIN cooperativa c ON c.id = p.cooperativa_id');
    expect(consulta.mock.calls[0]?.[0]).toContain('c.localidad AS "cooperativaLocalidad"');
    expect(consulta.mock.calls[0]?.[0]).toContain('p.descripcion');
  });
  it('lista todos los productos activos sin filtro de cooperativa', async () => {
    consulta.mockResolvedValueOnce({ rows: [], command: 'SELECT', rowCount: 0 } as never);
    await expect(listarProductos(undefined, 2)).resolves.toEqual([]);
    expect(consulta.mock.calls[0]?.[0]).toContain('WHERE p.activo = true ORDER BY p.nombre LIMIT $1 OFFSET $2');
    expect(consulta.mock.calls[0]?.[1]).toEqual([20, 20]);
  });
  it('valida pertenencia antes de actualizar', async () => {
    consulta.mockResolvedValueOnce({ rows: [{ cooperativaId: 'otra' }], command: 'SELECT', rowCount: 1 } as never);
    await expect(editarProducto('p', 'c', { precio: 4 })).rejects.toMatchObject({ codigo: 403 });
    expect(consulta).toHaveBeenCalledTimes(1);
  });
});
