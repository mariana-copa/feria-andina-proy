import type { NextFunction, Request, Response } from 'express';

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const errorBody = 'El pedido debe contener al menos un producto activo de la cooperativa, con cantidad mayor a cero y sin duplicados';

export interface CrearPedidoInput { cooperativaId: string; detalles: Array<{ productoId: string; cantidad: number }> }
export interface CambiarEstadoInput { id: string; estado: 'preparado' | 'entregado' | 'cancelado' }
type EstadoPedidoQuery = 'recibido' | 'preparado' | 'entregado' | 'cancelado';
export interface ListarPedidosQuery { estado?: EstadoPedidoQuery }
export interface ReporteVentasQuery { desde?: string; hasta?: string }

declare global { namespace Express { interface Request { crearPedidoInput?: CrearPedidoInput; pedidoId?: string; cambiarEstadoInput?: CambiarEstadoInput; listarPedidosQuery?: ListarPedidosQuery; reporteVentasQuery?: ReporteVentasQuery } } }

// Valida las fechas opcionales del reporte de ventas.
export function validarReporteVentas(req: Request, res: Response, next: NextFunction): void {
  const parsear = (valor: unknown): number | null => {
    if (valor === undefined) return null;
    if (typeof valor !== 'string') return Number.NaN;
    const fechaDia = /^\d{4}-\d{2}-\d{2}$/;
    const fechaIso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})$/;
    if (!fechaDia.test(valor) && !fechaIso.test(valor)) return Number.NaN;
    const tiempo = Date.parse(valor);
    if (!Number.isFinite(tiempo)) return Number.NaN;
    const dia = valor.slice(0, 10);
    if (new Date(`${dia}T00:00:00.000Z`).toISOString().slice(0, 10) !== dia) return Number.NaN;
    return tiempo;
  };
  const desde = req.query.desde;
  const hasta = req.query.hasta;
  const inicio = parsear(desde);
  const fin = parsear(hasta);
  if (Number.isNaN(inicio) || Number.isNaN(fin) || (inicio !== null && fin !== null && inicio > fin)) { res.status(400).json({ error: 'El rango de fechas es inválido' }); return; }
  req.reporteVentasQuery = { ...(typeof desde === 'string' ? { desde: `${desde}${/^\d{4}-\d{2}-\d{2}$/.test(desde) ? 'T00:00:00.000Z' : ''}` } : {}), ...(typeof hasta === 'string' ? { hasta: `${hasta}${/^\d{4}-\d{2}-\d{2}$/.test(hasta) ? 'T23:59:59.999Z' : ''}` } : {}) };
  next();
}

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
