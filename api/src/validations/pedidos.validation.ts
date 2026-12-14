import type { NextFunction, Request, Response } from 'express';

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const errorBody = 'El pedido debe contener al menos un producto activo de la cooperativa, con cantidad mayor a cero y sin duplicados';

export interface CrearPedidoInput { cooperativaId: string; detalles: Array<{ productoId: string; cantidad: number }> }
export interface CambiarEstadoInput { id: string; estado: 'preparado' | 'entregado' | 'cancelado' }
type EstadoPedidoQuery = 'recibido' | 'preparado' | 'entregado' | 'cancelado';
export interface ListarPedidosQuery { estado?: EstadoPedidoQuery }

declare global { namespace Express { interface Request { crearPedidoInput?: CrearPedidoInput; pedidoId?: string; cambiarEstadoInput?: CambiarEstadoInput; listarPedidosQuery?: ListarPedidosQuery } } }

// Valida el filtro opcional por estado.
export function validarListarPedidos(req: Request, res: Response, next: NextFunction): void {
  const estado = req.query.estado;
  if (estado === undefined) { req.listarPedidosQuery = {}; next(); return; }
  if (typeof estado !== 'string' || !['recibido', 'preparado', 'entregado', 'cancelado'].includes(estado)) { res.status(400).json({ error: 'El estado es inválido' }); return; }
  req.listarPedidosQuery = { estado: estado as EstadoPedidoQuery };
  next();
}

// Valida la estructura del pedido antes de ejecutar reglas de negocio.
export function validarCrearPedido(req: Request, res: Response, next: NextFunction): void {
  const body: unknown = req.body;
  if (typeof body !== 'object' || body === null) { res.status(400).json({ error: errorBody }); return; }
  const dato = body as Record<string, unknown>;
  if (typeof dato.cooperativaId !== 'string' || !uuidRegex.test(dato.cooperativaId) || !Array.isArray(dato.detalles) || dato.detalles.length === 0) { res.status(400).json({ error: errorBody }); return; }
  const detalles: Array<{ productoId: string; cantidad: number }> = [];
  const ids = new Set<string>();
  for (const detalle of dato.detalles as unknown[]) {
    if (typeof detalle !== 'object' || detalle === null) { res.status(400).json({ error: errorBody }); return; }
    const linea = detalle as Record<string, unknown>;
    if (typeof linea.productoId !== 'string' || !uuidRegex.test(linea.productoId) || ids.has(linea.productoId) || typeof linea.cantidad !== 'number' || !Number.isSafeInteger(linea.cantidad) || linea.cantidad < 1) { res.status(400).json({ error: errorBody }); return; }
    ids.add(linea.productoId);
    detalles.push({ productoId: linea.productoId, cantidad: linea.cantidad });
  }
  req.crearPedidoInput = { cooperativaId: dato.cooperativaId, detalles };
  next();
}

// Valida el UUID de la ruta del pedido.
export function validarPedidoId(req: Request, res: Response, next: NextFunction): void {
  const { id } = req.params;
  if (typeof id !== 'string' || !uuidRegex.test(id)) { res.status(400).json({ error: 'El id del pedido debe tener formato UUID' }); return; }
  req.pedidoId = id;
  next();
}

// Valida el estado solicitado para la actualización.
export function validarCambioEstado(req: Request, res: Response, next: NextFunction): void {
  const body: unknown = req.body;
  if (typeof body !== 'object' || body === null) { res.status(400).json({ error: 'El estado es inválido' }); return; }
  const estado = (body as Record<string, unknown>).estado;
  if (estado !== 'preparado' && estado !== 'entregado' && estado !== 'cancelado') { res.status(400).json({ error: 'El estado es inválido' }); return; }
  req.cambiarEstadoInput = { id: req.pedidoId ?? '', estado };
  next();
}
