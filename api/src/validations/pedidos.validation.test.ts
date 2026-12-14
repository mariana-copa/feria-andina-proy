import { describe, expect, it, vi } from 'vitest';
import type { NextFunction, Request, Response } from 'express';
import { validarCambioEstado, validarCrearPedido, validarListarPedidos, validarPedidoId } from './pedidos.validation.js';

const coopId = '550e8400-e29b-41d4-a716-446655440000';
const productoId = '550e8400-e29b-41d4-a716-446655440010';
function respuesta(): Response { return { status: vi.fn().mockReturnThis(), json: vi.fn() } as unknown as Response; }

describe('validaciones de pedidos', () => {
  it('acepta creación válida y conserva los datos validados', () => { const req = { body: { cooperativaId: coopId, detalles: [{ productoId, cantidad: 2 }] } } as unknown as Request; const next = vi.fn() as NextFunction; validarCrearPedido(req, respuesta(), next); expect(next).toHaveBeenCalledOnce(); expect(req.crearPedidoInput?.detalles[0]?.cantidad).toBe(2); });
  it('rechaza pedido vacío, cantidad inválida e IDs duplicados', () => { for (const detalles of [[], [{ productoId, cantidad: 0 }], [{ productoId, cantidad: 1 }, { productoId, cantidad: 2 }]]) { const res = respuesta(); validarCrearPedido({ body: { cooperativaId: coopId, detalles } } as unknown as Request, res, vi.fn() as NextFunction); expect(res.status).toHaveBeenCalledWith(400); } });
  it('rechaza UUID de ruta y estado con formato inválido', () => { const resId = respuesta(); validarPedidoId({ params: { id: 'no-uuid' } } as unknown as Request, resId, vi.fn() as NextFunction); expect(resId.status).toHaveBeenCalledWith(400); const resEstado = respuesta(); validarCambioEstado({ body: { estado: 'recibido' } } as unknown as Request, resEstado, vi.fn() as NextFunction); expect(resEstado.status).toHaveBeenCalledWith(400); });
  it('acepta el listado sin filtro o con un estado reconocido', () => {
    const nextSinFiltro = vi.fn() as NextFunction;
    const reqSinFiltro = { query: {} } as unknown as Request;
    validarListarPedidos(reqSinFiltro, respuesta(), nextSinFiltro);
    expect(nextSinFiltro).toHaveBeenCalledOnce();
    expect(reqSinFiltro.listarPedidosQuery).toEqual({});

    const nextConFiltro = vi.fn() as NextFunction;
    const reqConFiltro = { query: { estado: 'preparado' } } as unknown as Request;
    validarListarPedidos(reqConFiltro, respuesta(), nextConFiltro);
    expect(nextConFiltro).toHaveBeenCalledOnce();
    expect(reqConFiltro.listarPedidosQuery).toEqual({ estado: 'preparado' });
  });
  it('rechaza estados inválidos o repetidos en el query', () => {
    for (const estado of ['pendiente', ['recibido', 'preparado']]) {
      const res = respuesta();
      const next = vi.fn() as NextFunction;
      validarListarPedidos({ query: { estado } } as unknown as Request, res, next);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(next).not.toHaveBeenCalled();
    }
  });
});
