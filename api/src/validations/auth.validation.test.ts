import { describe, expect, it, vi } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { validarLogin } from './auth.validation.js';

describe('validarLogin', () => {
  it('acepta credenciales bien formadas', () => {
    const req = { body: { email: 'a@b.com', password: '123456' } } as Request;
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as unknown as Response;
    const next = vi.fn() as NextFunction;
    validarLogin(req, res, next);
    expect(next).toHaveBeenCalledOnce();
    expect(req.loginBody).toEqual({ email: 'a@b.com', password: '123456' });
  });

  it.each([{ email: '', password: '123456' }, { email: 'a@b.com', password: '12345' }, {}])('rechaza entrada inválida', (body) => {
    const req = { body } as Request;
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as unknown as Response;
    validarLogin(req, res, vi.fn() as NextFunction);
    expect(res.status).toHaveBeenCalledWith(400);
  });
});
