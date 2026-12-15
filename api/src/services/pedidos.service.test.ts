import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pool } from '../db/pool.js';
import { crearPedido } from './pedidos.service.js';

vi.mock('../db/pool.js', () => ({ pool: { connect: vi.fn() } }));
const consultaCliente = vi.fn();
const liberar = vi.fn();
const conectar = vi.mocked(pool.connect);
// Comprueba que los fallos transaccionales reviertan cambios y liberen la conexión.
describe('transacciones de pedidos', () => {
  beforeEach(() => { vi.resetAllMocks(); consultaCliente.mockReset(); conectar.mockResolvedValue({ query: consultaCliente, release: liberar } as never); });
  it('revierte si un producto no existe', async () => {
    consultaCliente.mockResolvedValueOnce({ rows: [], rowCount: 0 }).mockResolvedValueOnce({ rows: [], rowCount: 0 });
    await expect(crearPedido('u', 'c', [{ productoId: 'p', cantidad: 1 }])).rejects.toMatchObject({ codigo: 404 });
    expect(consultaCliente).toHaveBeenNthCalledWith(1, 'BEGIN');
    expect(consultaCliente).toHaveBeenLastCalledWith('ROLLBACK');
    expect(liberar).toHaveBeenCalledOnce();
  });
});
