import type { QueryResultRow } from 'pg';
import { pool } from '../db/pool.js';


///Representa la fila cruda tal como la devuelve PostgreSQL.
interface ProductoRow extends QueryResultRow {
  id: string;
  cooperativa_id: string;
  nombre: string;
  descripcion: string | null;
  precio: string | number;
  stock: number;
}

///Representa el modelo limpio de Producto que usa nuestra API y recibe el frontend.
export interface Producto {
  id: string;
  cooperativaId: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
}

///Consulta los productos activos de una cooperativa específica con paginación fija de 20 ítems.
export async function listarProductos(cooperativaId: string, pagina: number): Promise<Producto[]> {
  const resultado = await pool.query<ProductoRow>(
    `SELECT id, cooperativa_id, nombre, descripcion, precio, stock
     FROM producto
     WHERE cooperativa_id = $1 AND activo = true
     ORDER BY nombre ASC, id ASC
     LIMIT 20 OFFSET ($2 - 1) * 20`,
    [cooperativaId, pagina],
  );

///// Transforma cada fila cruda de PostgreSQL (ProductoRow) al contrato limpio de la API (Producto)
  return resultado.rows.map((row) => ({
    id: row.id,
    cooperativaId: row.cooperativa_id,
    nombre: row.nombre,
    descripcion: row.descripcion,
    precio: Number(row.precio),
    stock: row.stock,
  }));
}
