import type { Request, Response, NextFunction } from 'express';
import { listarProductos } from '../services/productos.service.js';

export async function obtenerProductos(req: Request, res: Response, next: NextFunction): Promise<void> {
  const consulta = req.productosQuery;
  if (consulta === undefined) {
    res.status(400).json({ error: 'Parámetros de consulta inválidos' });
    return;
  }

  try {
    const productos = await listarProductos(consulta.cooperativaId, consulta.pagina);
    res.status(200).json(productos);
  } catch (error: unknown) {
    next(error);
  }
}
