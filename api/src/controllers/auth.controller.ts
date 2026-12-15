import type { NextFunction, Request, Response } from 'express';
import { autenticarUsuario } from '../services/auth.service.js';

// Procesa un login ya validado y responde con token o credenciales inválidas.
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  const datos = req.loginBody;
  if (datos === undefined) { res.status(400).json({ error: 'Datos de login inválidos' }); return; }
  try {
    const resultado = await autenticarUsuario(datos.email, datos.password);
    if (resultado === null) { res.status(401).json({ error: 'El correo o la contraseña son incorrectos' }); return; }
    res.status(200).json(resultado);
  } catch (error: unknown) { next(error); }
}
