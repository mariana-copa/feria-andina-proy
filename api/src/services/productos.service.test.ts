import { beforeEach, describe, expect, it } from 'vitest';
import { configurarProductosPedidos, reiniciarPedidos } from './pedidos.service.js';
import { crearProducto, editarProducto, listarProductos, listarProductosPropios } from './productos.service.js';

const coop = '550e8400-e29b-41d4-a716-446655440000';
const id = '550e8400-e29b-41d4-a716-446655440010';
beforeEach(() => { reiniciarPedidos(); configurarProductosPedidos([{ id, cooperativaId: coop, nombre: 'Papa', precio: 10, stock: 3, activo: true }]); });

describe('servicio de productos en memoria compartida', () => {
  it('lista catálogo activo y lista propia con inactivos', async () => {
    editarProducto(id, coop, { activo: false });
    await expect(listarProductos(coop, 1)).resolves.toEqual([]);
    expect(listarProductosPropios(coop)).toHaveLength(1);
  });

  it('crea producto activo y modifica sus campos', () => {
    const nuevo = crearProducto(coop, { nombre: 'Quinua', descripcion: null, precio: 20, stock: 2, imagenUrl: null });
    expect(nuevo.activo).toBe(true);
    expect(editarProducto(nuevo.id, coop, { precio: 22, stock: 1 }).precio).toBe(22);
  });
});
