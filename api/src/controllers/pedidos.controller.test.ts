import { describe, expect, it, vi } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { crearPedidoController, listarPedidosController, obtenerPedidoController, cambiarEstadoPedidoController } from './pedidos.controller.js';
import { listarPedidos } from '../services/pedidos.service.js';

vi.mock('../services/pedidos.service.js', () => ({
  ErrorPedido: class ErrorPedido extends Error { constructor(public codigo: number, mensaje: string) { super(mensaje); } },
  crearPedido: vi.fn(() => ({ id: 'p', estado: 'recibido', total: 10, creadoEn: 'fecha' })),
  obtenerPedido: vi.fn(() => ({ id: 'p', detalles: [] })),
  cambiarEstadoPedido: vi.fn(() => ({ id: 'p', estado: 'preparado', actualizadoEn: 'fecha' })),
  listarPedidos: vi.fn(async () => [{ id: 'p', estado: 'recibido' }]),
}));
function respuesta(): Response { return { status: vi.fn().mockReturnThis(), json: vi.fn() } as unknown as Response; }

describe('controladores de pedidos', () => {
  it('responde 201 al crear y 200 al consultar o cambiar estado', async () => {
    const resCrear = respuesta(); await crearPedidoController({ crearPedidoInput: { cooperativaId: 'c', detalles: [] }, usuario: { usuarioId: 'u', rol: 'comprador', cooperativaId: null } } as unknown as Request, resCrear, vi.fn() as NextFunction); expect(resCrear.status).toHaveBeenCalledWith(201);
    const resObtener = respuesta(); await obtenerPedidoController({ pedidoId: 'p', usuario: { usuarioId: 'u', rol: 'comprador', cooperativaId: null } } as unknown as Request, resObtener, vi.fn() as NextFunction); expect(resObtener.status).toHaveBeenCalledWith(200);
    const resCambio = respuesta(); await cambiarEstadoPedidoController({ cambiarEstadoInput: { id: 'p', estado: 'preparado' }, usuario: { usuarioId: 'u', rol: 'cooperativa', cooperativaId: 'c' } } as unknown as Request, resCambio, vi.fn() as NextFunction); expect(resCambio.status).toHaveBeenCalledWith(200);
  });

  it('lista con la identidad y el filtro validados y responde con arreglo vacío si no hay resultados', async () => {
    const res = respuesta();
    await listarPedidosController({ listarPedidosQuery: { estado: 'recibido' }, usuario: { usuarioId: 'u', rol: 'cooperativa', cooperativaId: 'c' } } as unknown as Request, res, vi.fn() as NextFunction);

    expect(listarPedidos).toHaveBeenCalledWith('cooperativa', 'u', 'c', 'recibido');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([{ id: 'p', estado: 'recibido' }]);

    vi.mocked(listarPedidos).mockResolvedValueOnce([]);
    const resVacio = respuesta();
    await listarPedidosController({ listarPedidosQuery: {}, usuario: { usuarioId: 'u', rol: 'comprador', cooperativaId: null } } as unknown as Request, resVacio, vi.fn() as NextFunction);
    expect(resVacio.json).toHaveBeenCalledWith([]);
  });
});
