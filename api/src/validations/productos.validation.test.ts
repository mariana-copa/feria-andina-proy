import { describe, expect, it, vi } from 'vitest';
import type { NextFunction, Request, Response } from 'express';
import { validarConsultaProductos } from './productos.validation.js';

function crearRespuesta() {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  } as unknown as Response;
  return res;
}

describe('validarConsultaProductos', () => {
  it('acepta cooperativaId y pagina válidos', () => {
    const req = { query: { cooperativaId: '550e8400-e29b-41d4-a716-446655440000', pagina: '2' } } as unknown as Request;
    const res = crearRespuesta();
    const next = vi.fn() as NextFunction;
    validarConsultaProductos(req, res, next);
    expect(next).toHaveBeenCalledOnce();
    expect(req.productosQuery).toEqual({ cooperativaId: '550e8400-e29b-41d4-a716-446655440000', pagina: 2 });
  });

  it('rechaza cooperativaId ausente o inválido', () => {
    const req = { query: {} } as Request;
    const res = crearRespuesta();
    validarConsultaProductos(req, res, vi.fn() as NextFunction);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('rechaza una página no positiva', () => {
    const req = { query: { cooperativaId: '550e8400-e29b-41d4-a716-446655440000', pagina: '0' } } as unknown as Request;
    const res = crearRespuesta();
    validarConsultaProductos(req, res, vi.fn() as NextFunction);
    expect(res.status).toHaveBeenCalledWith(400);
  });
});
