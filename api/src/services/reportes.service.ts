import { pool } from '../db/pool.js';
import type { EstadoPedido } from './pedidos.service.js';

export interface ReporteVentas { totalRecaudado: number; pedidosPorEstado: Record<EstadoPedido, number>; productos: Array<{ productoId: string; nombre: string; cantidadVendida: number; subtotal: number }> }
// Calcula ventas, estados y productos para una cooperativa y un rango opcional.
export async function obtenerReporteVentas(cooperativaId: string, desde?: string, hasta?: string): Promise<ReporteVentas> {
  const [estados, ventas, total] = await Promise.all([
    pool.query<{ estado: EstadoPedido; cantidad: number | string }>('SELECT estado, COUNT(*) AS cantidad FROM pedido WHERE cooperativa_id = $1 AND ($2::timestamptz IS NULL OR creado_en >= $2) AND ($3::timestamptz IS NULL OR creado_en <= $3) GROUP BY estado', [cooperativaId, desde ?? null, hasta ?? null]),
    pool.query<{ productoId: string; nombre: string; cantidadVendida: number | string; subtotal: number | string }>("SELECT dp.producto_id AS \"productoId\", p.nombre, SUM(dp.cantidad) AS \"cantidadVendida\", SUM(dp.cantidad * dp.precio_unitario) AS subtotal FROM pedido pe JOIN detalle_pedido dp ON dp.pedido_id = pe.id JOIN producto p ON p.id = dp.producto_id WHERE pe.cooperativa_id = $1 AND pe.estado <> 'cancelado' AND ($2::timestamptz IS NULL OR pe.creado_en >= $2) AND ($3::timestamptz IS NULL OR pe.creado_en <= $3) GROUP BY dp.producto_id, p.nombre ORDER BY subtotal DESC", [cooperativaId, desde ?? null, hasta ?? null]),
    pool.query<{ total: number | string | null }>("SELECT COALESCE(SUM(total), 0) AS total FROM pedido WHERE cooperativa_id = $1 AND estado <> 'cancelado' AND ($2::timestamptz IS NULL OR creado_en >= $2) AND ($3::timestamptz IS NULL OR creado_en <= $3)", [cooperativaId, desde ?? null, hasta ?? null]),
  ]);
  const pedidosPorEstado: ReporteVentas['pedidosPorEstado'] = { recibido: 0, preparado: 0, entregado: 0, cancelado: 0 };
  for (const fila of estados.rows) pedidosPorEstado[fila.estado] = Number(fila.cantidad);
  return { totalRecaudado: Number(total.rows[0]?.total ?? 0), pedidosPorEstado, productos: ventas.rows.map((fila) => ({ ...fila, cantidadVendida: Number(fila.cantidadVendida), subtotal: Number(fila.subtotal) })) };
}
