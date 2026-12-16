import type { PoolClient } from 'pg';
import { randomUUID } from 'node:crypto';
import { pool } from '../db/pool.js';

export type EstadoPedido = 'recibido' | 'preparado' | 'entregado' | 'cancelado';
export interface DetallePedido { productoId: string; cantidad: number; precioUnitario: number; productoNombre?: string }
export interface Pedido { id: string; compradorId: string; cooperativaId: string; estado: EstadoPedido; total: number; creadoEn: string; actualizadoEn: string; detalles: DetallePedido[] }
export class ErrorPedido extends Error { constructor(public readonly codigo: number, mensaje: string) { super(mensaje); } }
type FilaPedido = { id: string; compradorId: string; cooperativaId: string; estado: EstadoPedido; total: number | string; creadoEn: Date | string; actualizadoEn: Date | string };

// Convierte una fila de pedido a su formato público con fechas ISO.
function mapearPedido(fila: FilaPedido, detalles: DetallePedido[]): Pedido {
  return { ...fila, total: Number(fila.total), creadoEn: new Date(fila.creadoEn).toISOString(), actualizadoEn: new Date(fila.actualizadoEn).toISOString(), detalles };
}

// Busca un pedido y devuelve también sus detalles dentro de la conexión indicada.
async function cargarPedido(cliente: PoolClient, id: string): Promise<Pedido> {
  const resultado = await cliente.query<FilaPedido>('SELECT id, comprador_id AS "compradorId", cooperativa_id AS "cooperativaId", estado, total, creado_en AS "creadoEn", actualizado_en AS "actualizadoEn" FROM pedido WHERE id = $1', [id]);
  const fila = resultado.rows[0];
  if (fila === undefined) throw new ErrorPedido(404, 'El pedido no existe');
  const lineas = await cliente.query<{ productoId: string; cantidad: number; precioUnitario: number | string }>('SELECT producto_id AS "productoId", cantidad, precio_unitario AS "precioUnitario" FROM detalle_pedido WHERE pedido_id = $1', [id]);
  return mapearPedido(fila, lineas.rows.map((linea) => ({ ...linea, cantidad: Number(linea.cantidad), precioUnitario: Number(linea.precioUnitario) })));
}

// Crea pedido, bloquea productos y descuenta stock atómicamente.
export async function crearPedido(compradorId: string, cooperativaId: string, detalles: Array<{ productoId: string; cantidad: number }>): Promise<Pedido> {
  const cliente = await pool.connect();
  try {
    await cliente.query('BEGIN');
    const ids = detalles.map((linea) => linea.productoId);
    const bloqueados = await cliente.query<{ id: string; cooperativaId: string; nombre: string; precio: number | string; stock: number; activo: boolean }>('SELECT id, cooperativa_id AS "cooperativaId", nombre, precio, stock, activo FROM producto WHERE id = ANY($1::uuid[]) ORDER BY id FOR UPDATE', [ids]);
    const porId = new Map(bloqueados.rows.map((producto) => [producto.id, producto]));
    for (const linea of detalles) {
      const producto = porId.get(linea.productoId);
      if (producto === undefined) throw new ErrorPedido(404, `El producto ${linea.productoId} no existe`);
      if (!producto.activo || producto.cooperativaId !== cooperativaId) throw new ErrorPedido(422, 'El producto está inactivo o pertenece a otra cooperativa');
      if (Number(producto.stock) < linea.cantidad) throw new ErrorPedido(409, `Stock insuficiente para producto ${producto.nombre}. Disponible: ${producto.stock}, solicitado: ${linea.cantidad}`);
    }
    const lineas = detalles.map((linea) => ({ ...linea, precioUnitario: Number(porId.get(linea.productoId)?.precio) }));
    const total = lineas.reduce((suma, linea) => suma + linea.precioUnitario * linea.cantidad, 0);
    const insertado = await cliente.query<FilaPedido>('INSERT INTO pedido (id, comprador_id, cooperativa_id, estado, total) VALUES ($1, $2, $3, $4, $5) RETURNING id, comprador_id AS "compradorId", cooperativa_id AS "cooperativaId", estado, total, creado_en AS "creadoEn", actualizado_en AS "actualizadoEn"', [randomUUID(), compradorId, cooperativaId, 'recibido', total]);
    const fila = insertado.rows[0];
    if (fila === undefined) throw new Error('No se pudo crear el pedido');
    for (const linea of lineas) {
      await cliente.query('UPDATE producto SET stock = stock - $1 WHERE id = $2', [linea.cantidad, linea.productoId]);
      await cliente.query('INSERT INTO detalle_pedido (id, pedido_id, producto_id, cantidad, precio_unitario) VALUES ($1, $2, $3, $4, $5)', [randomUUID(), fila.id, linea.productoId, linea.cantidad, linea.precioUnitario]);
    }
    await cliente.query('COMMIT');
    return mapearPedido(fila, lineas);
  } catch (error: unknown) {
    await cliente.query('ROLLBACK');
    throw error;
  } finally { cliente.release(); }
}

// Obtiene un pedido y verifica el acceso del comprador o de su cooperativa destinataria.
export async function obtenerPedido(id: string, usuarioId: string, cooperativaId: string | null): Promise<Pedido> {
  const cliente = await pool.connect();
  try {
    const pedido = await cargarPedido(cliente, id);
    if (pedido.compradorId !== usuarioId && pedido.cooperativaId !== cooperativaId) throw new ErrorPedido(403, 'No tiene permisos para acceder a este recurso');
    return pedido;
  } finally { cliente.release(); }
}

// Lista pedidos visibles para la identidad y aplica filtros opcionales.
export async function listarPedidos(rol: 'comprador' | 'cooperativa', usuarioId: string, cooperativaId: string | null, estado?: EstadoPedido): Promise<Pedido[]> {
  const columna = rol === 'cooperativa' ? 'cooperativa_id' : 'comprador_id';
  const identidad = rol === 'cooperativa' ? cooperativaId : usuarioId;
  const resultado = await pool.query<FilaPedido>(`SELECT id, comprador_id AS "compradorId", cooperativa_id AS "cooperativaId", estado, total, creado_en AS "creadoEn", actualizado_en AS "actualizadoEn" FROM pedido WHERE ${columna} = $1 AND ($2::text IS NULL OR estado = $2) ORDER BY creado_en DESC`, [identidad, estado ?? null]);
  const pedidos: Pedido[] = [];
  for (const fila of resultado.rows) {
    const lineas = await pool.query<{ productoId: string; productoNombre: string; cantidad: number; precioUnitario: number | string }>('SELECT dp.producto_id AS "productoId", p.nombre AS "productoNombre", dp.cantidad, dp.precio_unitario AS "precioUnitario" FROM detalle_pedido dp JOIN producto p ON p.id = dp.producto_id WHERE dp.pedido_id = $1', [fila.id]);
    pedidos.push(mapearPedido(fila, lineas.rows.map((linea) => ({ ...linea, cantidad: Number(linea.cantidad), precioUnitario: Number(linea.precioUnitario) }))));
  }
  return pedidos;
}

// Actualiza el estado permitido y devuelve stock dentro de la transacción al cancelar.
export async function cambiarEstadoPedido(id: string, cooperativaId: string | null, estado: 'preparado' | 'entregado' | 'cancelado'): Promise<Pick<Pedido, 'id' | 'estado' | 'actualizadoEn'>> {
  const cliente = await pool.connect();
  try {
    await cliente.query('BEGIN');
    const resultado = await cliente.query<FilaPedido>('SELECT id, comprador_id AS "compradorId", cooperativa_id AS "cooperativaId", estado, total, creado_en AS "creadoEn", actualizado_en AS "actualizadoEn" FROM pedido WHERE id = $1 FOR UPDATE', [id]);
    const pedido = resultado.rows[0];
    if (pedido === undefined) throw new ErrorPedido(404, 'El pedido no existe');
    if (pedido.cooperativaId !== cooperativaId) throw new ErrorPedido(403, 'No tiene permisos para acceder a este recurso');
    const permitido = (pedido.estado === 'recibido' && (estado === 'preparado' || estado === 'cancelado')) || (pedido.estado === 'preparado' && (estado === 'entregado' || estado === 'cancelado'));
    if (!permitido) throw new ErrorPedido(409, 'El estado actual no permite la transición solicitada');
    if (estado === 'cancelado') {
      const lineas = await cliente.query<{ productoId: string; cantidad: number }>('SELECT producto_id AS "productoId", cantidad FROM detalle_pedido WHERE pedido_id = $1', [id]);
      for (const linea of lineas.rows) await cliente.query('UPDATE producto SET stock = stock + $1 WHERE id = $2', [linea.cantidad, linea.productoId]);
    }
    const actualizado = await cliente.query<{ id: string; estado: EstadoPedido; actualizadoEn: Date | string }>('UPDATE pedido SET estado = $1, actualizado_en = NOW() WHERE id = $2 RETURNING id, estado, actualizado_en AS "actualizadoEn"', [estado, id]);
    await cliente.query('COMMIT');
    const fila = actualizado.rows[0];
    if (fila === undefined) throw new Error('No se pudo actualizar el pedido');
    return { id: fila.id, estado: fila.estado, actualizadoEn: new Date(fila.actualizadoEn).toISOString() };
  } catch (error: unknown) { await cliente.query('ROLLBACK'); throw error; }
  finally { cliente.release(); }
}
