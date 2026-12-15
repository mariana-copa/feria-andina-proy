import { randomUUID } from 'node:crypto';
import { pool } from '../db/pool.js';

export interface Producto { id: string; cooperativaId: string; nombre: string; descripcion: string | null; precio: number; stock: number; imagenUrl: string | null; activo: boolean; cooperativaNombre?: string; cooperativaLocalidad?: string | null }
export class ErrorProducto extends Error { constructor(public readonly codigo: number, mensaje: string) { super(mensaje); } }
type CambiosProducto = Partial<Pick<Producto, 'nombre' | 'descripcion' | 'precio' | 'stock' | 'imagenUrl' | 'activo'>>;
const columnas: Record<keyof CambiosProducto, string> = { nombre: 'nombre', descripcion: 'descripcion', precio: 'precio', stock: 'stock', imagenUrl: 'imagen_url', activo: 'activo' };

// Convierte filas de PostgreSQL al formato público camelCase.
function mapearProducto(fila: Record<string, unknown>): Producto {
  return { id: String(fila.id), cooperativaId: String(fila.cooperativaId), nombre: String(fila.nombre), descripcion: fila.descripcion as string | null, precio: Number(fila.precio), stock: Number(fila.stock), imagenUrl: fila.imagenUrl as string | null, activo: Boolean(fila.activo), ...(typeof fila.cooperativaNombre === 'string' ? { cooperativaNombre: fila.cooperativaNombre } : {}), ...(fila.cooperativaLocalidad === null || typeof fila.cooperativaLocalidad === 'string' ? { cooperativaLocalidad: fila.cooperativaLocalidad } : {}) };
}

// Lista los productos activos de una cooperativa para el catálogo público.
export async function listarProductos(cooperativaId: string | undefined, pagina: number): Promise<Producto[]> {
  const resultado = cooperativaId === undefined
    ? await pool.query('SELECT p.id, p.cooperativa_id AS "cooperativaId", p.nombre, p.descripcion, p.precio, p.stock, p.imagen_url AS "imagenUrl", p.activo, c.nombre AS "cooperativaNombre", c.localidad AS "cooperativaLocalidad" FROM producto p JOIN cooperativa c ON c.id = p.cooperativa_id WHERE p.activo = true ORDER BY p.nombre LIMIT $1 OFFSET $2', [20, (pagina - 1) * 20])
    : await pool.query('SELECT p.id, p.cooperativa_id AS "cooperativaId", p.nombre, p.descripcion, p.precio, p.stock, p.imagen_url AS "imagenUrl", p.activo, c.nombre AS "cooperativaNombre", c.localidad AS "cooperativaLocalidad" FROM producto p JOIN cooperativa c ON c.id = p.cooperativa_id WHERE p.cooperativa_id = $1 AND p.activo = true ORDER BY p.nombre LIMIT $2 OFFSET $3', [cooperativaId, 20, (pagina - 1) * 20]);
  return resultado.rows.map((fila) => mapearProducto(fila));
}

// Lista productos propios, incluidos los que están dados de baja.
export async function listarProductosPropios(cooperativaId: string): Promise<Producto[]> {
  const resultado = await pool.query('SELECT id, cooperativa_id AS "cooperativaId", nombre, descripcion, precio, stock, imagen_url AS "imagenUrl", activo FROM producto WHERE cooperativa_id = $1 ORDER BY nombre', [cooperativaId]);
  return resultado.rows.map((fila) => mapearProducto(fila));
}

// Crea un producto activo asociado a la cooperativa autenticada.
export async function crearProducto(cooperativaId: string, datos: Omit<Producto, 'id' | 'cooperativaId' | 'activo'>): Promise<Producto> {
  const resultado = await pool.query('INSERT INTO producto (id, cooperativa_id, nombre, descripcion, precio, stock, imagen_url, activo) VALUES ($1, $2, $3, $4, $5, $6, $7, true) RETURNING id, cooperativa_id AS "cooperativaId", nombre, descripcion, precio, stock, imagen_url AS "imagenUrl", activo', [randomUUID(), cooperativaId, datos.nombre, datos.descripcion, datos.precio, datos.stock, datos.imagenUrl]);
  const fila = resultado.rows[0];
  if (fila === undefined) throw new Error('No se pudo crear el producto');
  return mapearProducto(fila);
}

// Actualiza solo los campos enviados después de validar existencia y pertenencia.
export async function editarProducto(id: string, cooperativaId: string, cambios: CambiosProducto): Promise<Producto> {
  const actual = await pool.query('SELECT cooperativa_id AS "cooperativaId" FROM producto WHERE id = $1', [id]);
  const filaActual = actual.rows[0];
  if (filaActual === undefined) throw new ErrorProducto(404, 'El producto no existe');
  if (filaActual.cooperativaId !== cooperativaId) throw new ErrorProducto(403, 'No tiene permisos para acceder a este recurso');
  const campos = Object.entries(cambios) as Array<[keyof CambiosProducto, CambiosProducto[keyof CambiosProducto]]>;
  const valores: unknown[] = [id];
  const asignaciones = campos.map(([campo, valor], indice) => { valores.push(valor); return `${columnas[campo]} = $${indice + 2}`; });
  const resultado = await pool.query(`UPDATE producto SET ${asignaciones.join(', ')} WHERE id = $1 RETURNING id, cooperativa_id AS "cooperativaId", nombre, descripcion, precio, stock, imagen_url AS "imagenUrl", activo`, valores);
  const actualizado = resultado.rows[0];
  if (actualizado === undefined) throw new ErrorProducto(404, 'El producto no existe');
  return mapearProducto(actualizado);
}
