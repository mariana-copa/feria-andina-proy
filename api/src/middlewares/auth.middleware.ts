import type { NextFunction, Request, Response } from 'express';
import type { Identidad, Rol } from '../services/auth.service.js';
import { verificarToken } from '../services/auth.service.js';

declare global {
  namespace Express { interface Request { usuario?: Identidad } }
}

// Verifica el token Bearer y adjunta la identidad autenticada a la solicitud.
export function autenticar(req: Request, res: Response, next: NextFunction): void {
  const authorization = req.get('Authorization');
  if (authorization === undefined || !authorization.startsWith('Bearer ')) {
    res.status(401).json({ error: 'No autenticado' });
    return;
  }
  const identidad = verificarToken(authorization.slice(7));
  if (identidad === null) { res.status(401).json({ error: 'No autenticado' }); return; }
  req.usuario = identidad;
  next();
}

// Restringe el acceso a los roles indicados.
export function autorizarRol(...rolesPermitidos: Rol[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (req.usuario === undefined) { res.status(401).json({ error: 'No autenticado' }); return; }
    if (!rolesPermitidos.includes(req.usuario.rol)) { res.status(403).json({ error: 'No tiene permisos para acceder a este recurso' }); return; }
    next();
  };
}
