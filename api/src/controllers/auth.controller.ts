import type { NextFunction, Request, Response } from 'express';
import { iniciarSesion } from '../services/auth.service.js';

// Procesa un login ya validado y responde con token o credenciales inválidas.
export function login(req: Request, res: Response, next: NextFunction): void {
  const datos = req.loginBody;
  if (datos === undefined) { res.status(400).json({ error: 'Datos de login inválidos' }); return; }
  try {
    const resultado = iniciarSesion(datos.email, datos.password);
    if (resultado === null) { res.status(401).json({ error: 'Credenciales inválidas' }); return; }
    res.status(200).json(resultado);
  } catch (error: unknown) { next(error); }
}
