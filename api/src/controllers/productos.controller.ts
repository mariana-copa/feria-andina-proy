import type { Request, Response, NextFunction } from 'express';
import { crearProducto as crear, editarProducto, ErrorProducto, listarProductos, listarProductosPropios } from '../services/productos.service.js';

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

// Devuelve todos los productos de la cooperativa autenticada.
export async function obtenerProductosPropios(req: Request, res: Response, next: NextFunction): Promise<void> {
  const cooperativaId = req.usuario?.cooperativaId;
  if (cooperativaId === null || cooperativaId === undefined) { res.status(403).json({ error: 'La identidad no tiene una cooperativa asociada' }); return; }
  try { res.status(200).json(await listarProductosPropios(cooperativaId)); } catch (error: unknown) { next(error); }
}

// Crea un producto asociado exclusivamente a la cooperativa del token.
export async function crearProducto(req: Request, res: Response, next: NextFunction): Promise<void> {
  const cooperativaId = req.usuario?.cooperativaId;
  if (cooperativaId === null || cooperativaId === undefined) { res.status(403).json({ error: 'La identidad no tiene una cooperativa asociada' }); return; }
  const datos = req.crearProductoInput;
  if (datos === undefined) { res.status(400).json({ error: 'Los datos del producto son inválidos' }); return; }
  try { res.status(201).json(await crear(cooperativaId, { descripcion: null, imagenUrl: null, ...datos })); } catch (error: unknown) { next(error); }
}

// Edita un producto propio y conserva los errores de existencia y pertenencia.
export async function actualizarProducto(req: Request, res: Response, next: NextFunction): Promise<void> {
  const cooperativaId = req.usuario?.cooperativaId; const id = req.productoId; const cambios = req.editarProductoInput;
  if (cooperativaId === null || cooperativaId === undefined) { res.status(403).json({ error: 'La identidad no tiene una cooperativa asociada' }); return; }
  if (id === undefined || cambios === undefined) { res.status(400).json({ error: 'Debe enviar al menos un campo editable válido' }); return; }
  try { res.status(200).json(await editarProducto(id, cooperativaId, cambios)); }
  catch (error: unknown) { if (error instanceof ErrorProducto) { res.status(error.codigo).json({ error: error.message }); return; } next(error); }
}
