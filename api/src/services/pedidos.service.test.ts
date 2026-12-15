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
  it('genera UUID para el pedido y cada detalle insertado', async () => {
    consultaCliente
      .mockResolvedValueOnce({ rows: [], rowCount: null })
      .mockResolvedValueOnce({ rows: [{ id: 'producto-1', cooperativaId: 'c', nombre: 'Producto', precio: '12.5', stock: 4, activo: true }], rowCount: 1 })
      .mockResolvedValueOnce({ rows: [{ id: 'pedido-1', compradorId: 'u', cooperativaId: 'c', estado: 'recibido', total: '12.5', creadoEn: new Date('2026-01-01T00:00:00.000Z'), actualizadoEn: new Date('2026-01-01T00:00:00.000Z') }], rowCount: 1 })
      .mockResolvedValueOnce({ rows: [], rowCount: 1 })
      .mockResolvedValueOnce({ rows: [], rowCount: 1 })
      .mockResolvedValueOnce({ rows: [], rowCount: null });

    await crearPedido('u', 'c', [{ productoId: 'producto-1', cantidad: 1 }]);

    const insercionPedido = consultaCliente.mock.calls.find(([sql]) => typeof sql === 'string' && sql.startsWith('INSERT INTO pedido'));
    const insercionDetalle = consultaCliente.mock.calls.find(([sql]) => typeof sql === 'string' && sql.startsWith('INSERT INTO detalle_pedido'));
    expect(insercionPedido?.[0]).toContain('(id, comprador_id, cooperativa_id, estado, total)');
    expect(insercionPedido?.[1]?.[0]).toMatch(/^[0-9a-f-]{36}$/i);
    expect(insercionDetalle?.[0]).toContain('(id, pedido_id, producto_id, cantidad, precio_unitario)');
    expect(insercionDetalle?.[1]?.[0]).toMatch(/^[0-9a-f-]{36}$/i);
  });
});
