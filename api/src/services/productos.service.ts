import { randomUUID } from 'node:crypto';
import { agregarProductoMemoria, actualizarProductoMemoria, obtenerProductosMemoria, type ProductoMemoria } from './pedidos.service.js';

export type Producto = ProductoMemoria;
export class ErrorProducto extends Error { constructor(public readonly codigo: number, mensaje: string) { super(mensaje); } }

// Lista los productos activos de una cooperativa para el catálogo público.
export async function listarProductos(cooperativaId: string, pagina: number): Promise<Producto[]> {
  return obtenerProductosMemoria(cooperativaId).sort((a, b) => a.nombre.localeCompare(b.nombre)).slice((pagina - 1) * 20, pagina * 20);
}

// Lista productos propios, incluidos los que están dados de baja.
export function listarProductosPropios(cooperativaId: string): Producto[] { return obtenerProductosMemoria(cooperativaId, true); }

// Crea un producto activo asociado a la cooperativa autenticada.
export function crearProducto(cooperativaId: string, datos: Omit<Producto, 'id' | 'cooperativaId' | 'activo'>): Producto {
  return agregarProductoMemoria({ ...datos, id: randomUUID(), cooperativaId, activo: true });
}

// Actualiza parcialmente un producto propio sin cambiar su cooperativa.
export function editarProducto(id: string, cooperativaId: string, cambios: Partial<Pick<Producto, 'nombre' | 'descripcion' | 'precio' | 'stock' | 'imagenUrl' | 'activo'>>): Producto {
  const producto = obtenerProductosMemoria(undefined, true).find((elemento) => elemento.id === id);
  if (producto === undefined) throw new ErrorProducto(404, 'El producto no existe');
  if (producto.cooperativaId !== cooperativaId) throw new ErrorProducto(403, 'No tiene permisos para acceder a este recurso');
  const actualizado = actualizarProductoMemoria(id, cambios);
  if (actualizado === undefined) throw new ErrorProducto(404, 'El producto no existe');
  return actualizado;
}
