import type { NextFunction, Request, Response } from 'express';

export interface LoginBody { email: string; password: string }

declare global {
  namespace Express {
    interface Request { loginBody?: LoginBody }
  }
}

// Valida el formato del cuerpo de inicio de sesión.
export function validarLogin(req: Request, res: Response, next: NextFunction): void {
  const body: unknown = req.body;
  if (typeof body !== 'object' || body === null || !('email' in body) || !('password' in body)) {
    res.status(400).json({ error: 'El email y la contraseña son obligatorios' });
    return;
  }
  const { email, password } = body;
  if (typeof email !== 'string') {
    res.status(400).json({ error: 'El email debe tener un formato válido' });
    return;
  }
  const emailNormalizado = email.trim().toLowerCase();
  if (emailNormalizado === '' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
    res.status(400).json({ error: 'El email debe tener un formato válido' });
    return;
  }
  if (typeof password !== 'string' || password.trim() === '' || password.length < 6) {
    res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    return;
  }
  req.loginBody = { email: emailNormalizado, password };
  next();
}
