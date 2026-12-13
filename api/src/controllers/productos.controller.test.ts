import { describe, expect, it, vi } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { obtenerProductos } from './productos.controller.js';

vi.mock('../services/productos.service.js', () => ({ listarProductos: vi.fn().mockResolvedValue([]) }));

describe('obtenerProductos', () => {
  it('devuelve productos con estado 200', async () => {
    const req = { productosQuery: { cooperativaId: 'c1', pagina: 1 } } as unknown as Request;
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as unknown as Response;
    await obtenerProductos(req, res, vi.fn() as NextFunction);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([]);
  });
});
