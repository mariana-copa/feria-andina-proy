import type { NextFunction, Request, Response } from 'express';

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface ProductosQuery {
  cooperativaId?: string;
  pagina: number;
}
export type CrearProductoInput = { nombre: string; descripcion?: string | null; precio: number; stock: number; imagenUrl?: string | null };
export type EditarProductoInput = Partial<CrearProductoInput> & { activo?: boolean };

declare global {
  namespace Express {
    interface Request {
      productosQuery?: ProductosQuery;
      crearProductoInput?: CrearProductoInput;
      editarProductoInput?: EditarProductoInput;
      productoId?: string;
    }
  }
}

// Valida los campos requeridos para crear un producto.
export function validarCrearProducto(req: Request, res: Response, next: NextFunction): void {
  const d: unknown = req.body;
  if (typeof d !== 'object' || d === null || Array.isArray(d)) { res.status(400).json({ error: 'El cuerpo del producto es inválido' }); return; }
  const b = d as Record<string, unknown>;
  if (typeof b.nombre !== 'string' || b.nombre.trim() === '' || typeof b.precio !== 'number' || !Number.isFinite(b.precio) || b.precio <= 0 || !Number.isInteger(b.stock) || (b.stock as number) < 0 || (b.descripcion !== undefined && b.descripcion !== null && typeof b.descripcion !== 'string') || (b.imagenUrl !== undefined && b.imagenUrl !== null && typeof b.imagenUrl !== 'string')) { res.status(400).json({ error: 'Los datos del producto son inválidos' }); return; }
  req.crearProductoInput = { nombre: b.nombre.trim(), precio: b.precio, stock: b.stock as number, ...(b.descripcion === undefined ? {} : { descripcion: b.descripcion as string | null }), ...(b.imagenUrl === undefined ? {} : { imagenUrl: b.imagenUrl as string | null }) };
  next();
}

// Valida el UUID y los campos enviados para una actualización parcial.
export function validarEditarProducto(req: Request, res: Response, next: NextFunction): void {
  const id = req.params.id;
  if (typeof id !== 'string' || !uuidRegex.test(id)) { res.status(400).json({ error: 'id debe tener formato UUID válido' }); return; }
  const d: unknown = req.body;
  if (typeof d !== 'object' || d === null || Array.isArray(d)) { res.status(400).json({ error: 'Debe enviar al menos un campo editable válido' }); return; }
  const b = d as Record<string, unknown>; const cambios: EditarProductoInput = {};
  if ('nombre' in b) { if (typeof b.nombre !== 'string' || b.nombre.trim() === '') { res.status(400).json({ error: 'nombre debe ser un texto no vacío' }); return; } cambios.nombre = b.nombre.trim(); }
  if ('descripcion' in b) { if (b.descripcion !== null && typeof b.descripcion !== 'string') { res.status(400).json({ error: 'descripcion debe ser texto o null' }); return; } cambios.descripcion = b.descripcion as string | null; }
  if ('precio' in b) { if (typeof b.precio !== 'number' || !Number.isFinite(b.precio) || b.precio <= 0) { res.status(400).json({ error: 'precio debe ser un número mayor que cero' }); return; } cambios.precio = b.precio; }
  if ('stock' in b) { if (typeof b.stock !== 'number' || !Number.isInteger(b.stock) || b.stock < 0) { res.status(400).json({ error: 'stock debe ser un entero mayor o igual a cero' }); return; } cambios.stock = b.stock; }
  if ('imagenUrl' in b) { if (b.imagenUrl !== null && typeof b.imagenUrl !== 'string') { res.status(400).json({ error: 'imagenUrl debe ser texto o null' }); return; } cambios.imagenUrl = b.imagenUrl as string | null; }
  if ('activo' in b) { if (typeof b.activo !== 'boolean') { res.status(400).json({ error: 'activo debe ser booleano' }); return; } cambios.activo = b.activo; }
  if (Object.keys(cambios).length === 0) { res.status(400).json({ error: 'Debe enviar al menos un campo editable válido' }); return; }
  req.productoId = id; req.editarProductoInput = cambios; next();
}
// Valida que cooperativaId sea un UUID válido y pagina un entero positivo antes de pasar al controlador.
export function validarConsultaProductos(req: Request, res: Response, next: NextFunction): void {
  const { cooperativaId, pagina } = req.query;

  if (cooperativaId !== undefined && (typeof cooperativaId !== 'string' || !uuidRegex.test(cooperativaId))) {
    res.status(400).json({ error: 'cooperativaId debe tener formato UUID válido' });
    return;
  }

  let paginaValidada = 1;
  if (pagina !== undefined) {
    if (typeof pagina !== 'string' || !/^[1-9]\d*$/.test(pagina)) {
      res.status(400).json({ error: 'pagina debe ser un entero positivo' });
      return;
    }
    paginaValidada = Number(pagina);
    if (!Number.isSafeInteger(paginaValidada)) {
      res.status(400).json({ error: 'pagina debe ser un entero positivo' });
      return;
    }
  }

  req.productosQuery = { ...(cooperativaId === undefined ? {} : { cooperativaId }), pagina: paginaValidada };
  next();
}
