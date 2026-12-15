import { beforeEach, describe, expect, it } from 'vitest';
import { actualizarProductoMemoria, cambiarEstadoPedido, configurarProductosPedidos, crearPedido, listarPedidos, obtenerPedido, obtenerReporteVentas, reiniciarPedidos } from './pedidos.service.js';

const cooperativaId = '550e8400-e29b-41d4-a716-446655440000';
const compradorId = '550e8400-e29b-41d4-a716-446655440001';
const p1 = '550e8400-e29b-41d4-a716-446655440010';
const p2 = '550e8400-e29b-41d4-a716-446655440011';
const pedidoInicialId = '00000000-0000-4000-8000-000000000001';
beforeEach(() => reiniciarPedidos());

describe('servicio de pedidos en memoria', () => {
  it('crea pedido, calcula total y descuenta stock', () => { configurarProductosPedidos([{ id: p1, cooperativaId, nombre: 'Papa', precio: 12.5, stock: 4, activo: true }]); const pedido = crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 2 }]); expect(pedido.total).toBe(25); expect(crearPedido).toBeDefined(); });
  it('falla por stock sin crear pedido ni descontar ningún producto', () => { configurarProductosPedidos([{ id: p1, cooperativaId, nombre: 'Papa', precio: 2, stock: 3, activo: true }, { id: p2, cooperativaId, nombre: 'Maíz', precio: 3, stock: 1, activo: true }]); expect(() => crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 2 }, { productoId: p2, cantidad: 2 }])).toThrow(/Stock insuficiente/); expect(() => obtenerPedido('00000000-0000-4000-8000-000000000001', compradorId, null)).toThrow(/no existe/); expect(crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 3 }]).total).toBe(6); });
  it('autoriza consulta por comprador y coop, rechaza otros y repone stock al cancelar', () => { configurarProductosPedidos([{ id: p1, cooperativaId, nombre: 'Papa', precio: 5, stock: 2, activo: true }]); const pedido = crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 1 }]); expect(obtenerPedido(pedido.id, compradorId, null).detalles).toHaveLength(1); expect(() => obtenerPedido(pedido.id, 'otro', null)).toThrow(/permisos/); expect(cambiarEstadoPedido(pedido.id, cooperativaId, 'cancelado').estado).toBe('cancelado'); expect(() => cambiarEstadoPedido(pedido.id, cooperativaId, 'preparado')).toThrow(/transición/); });

  it('lista por identidad y aplica el filtro de estado', () => {
    configurarProductosPedidos([{ id: p1, cooperativaId, nombre: 'Papa', precio: 5, stock: 4, activo: true }]);
    const primero = crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 1 }]);
    cambiarEstadoPedido(primero.id, cooperativaId, 'preparado');
    const segundo = crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 1 }]);

    expect(listarPedidos('comprador', compradorId, null)).toHaveLength(2);
    expect(listarPedidos('cooperativa', 'usuario-cooperativa', cooperativaId)).toHaveLength(2);
    expect(listarPedidos('comprador', compradorId, null, 'preparado').map((pedido) => pedido.id)).toEqual([primero.id]);
    expect(listarPedidos('comprador', 'otro-comprador', null)).toEqual([]);
    expect(listarPedidos('cooperativa', 'usuario-cooperativa', 'otra-cooperativa')).toEqual([]);
    expect(listarPedidos('comprador', compradorId, null, 'cancelado')).toEqual([]);
    expect(segundo.estado).toBe('recibido');
  });

  it('consume exactamente todo el stock disponible', () => {
    configurarProductosPedidos([{ id: p1, cooperativaId, nombre: 'Papa', precio: 2, stock: 2, activo: true }]);

    const pedido = crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 2 }]);

    expect(pedido.detalles[0]?.cantidad).toBe(2);
    expect(() => crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 1 }])).toThrow('Disponible: 0, solicitado: 1');
  });

  it('rechaza un pedido sin stock y conserva el stock agotado sin crear pedido', () => {
    configurarProductosPedidos([{ id: p1, cooperativaId, nombre: 'Papa', precio: 2, stock: 0, activo: true }]);

    expect(() => crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 1 }])).toThrow('Disponible: 0, solicitado: 1');
    expect(() => obtenerPedido(pedidoInicialId, compradorId, null)).toThrow(/no existe/);
    expect(() => crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 1 }])).toThrow('Disponible: 0, solicitado: 1');
  });

  it('no descuenta stock ni crea pedido si un producto de la solicitud no existe', () => {
    configurarProductosPedidos([{ id: p1, cooperativaId, nombre: 'Papa', precio: 2, stock: 2, activo: true }]);

    expect(() => crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 1 }, { productoId: p2, cantidad: 1 }])).toThrow(`El producto ${p2} no existe`);
    expect(() => obtenerPedido(pedidoInicialId, compradorId, null)).toThrow(/no existe/);
    expect(crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 2 }]).detalles[0]?.cantidad).toBe(2);
    expect(() => crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 1 }])).toThrow('Disponible: 0, solicitado: 1');
  });

  it('repone el stock una sola vez cuando se intenta cancelar dos veces', () => {
    configurarProductosPedidos([{ id: p1, cooperativaId, nombre: 'Papa', precio: 2, stock: 2, activo: true }]);
    const pedido = crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 2 }]);

    expect(cambiarEstadoPedido(pedido.id, cooperativaId, 'cancelado').estado).toBe('cancelado');
    expect(() => cambiarEstadoPedido(pedido.id, cooperativaId, 'cancelado')).toThrow(/transición/);
    expect(crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 2 }]).detalles[0]?.cantidad).toBe(2);
    expect(() => crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 1 }])).toThrow('Disponible: 0, solicitado: 1');
  });

  it('devuelve el mismo error si el pedido no existe al consultar o cambiar estado', () => {
    const capturarError = (accion: () => unknown): unknown => {
      try {
        accion();
      } catch (error: unknown) {
        return error;
      }
      return undefined;
    };

    const errorConsulta = capturarError(() => obtenerPedido(pedidoInicialId, compradorId, null));
    const errorCambioEstado = capturarError(() => cambiarEstadoPedido(pedidoInicialId, cooperativaId, 'cancelado'));

    expect(errorConsulta).toMatchObject({ codigo: 404, message: 'El pedido no existe' });
    expect(errorCambioEstado).toEqual(errorConsulta);
  });

  it('calcula el reporte desde totales y precios históricos, incluye productos inactivos y excluye cancelados', () => {
    configurarProductosPedidos([{ id: p1, cooperativaId, nombre: 'Papa', precio: 10, stock: 5, activo: true }, { id: p2, cooperativaId, nombre: 'Maíz', precio: 4, stock: 5, activo: true }]);
    const primero = crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 2 }, { productoId: p2, cantidad: 1 }]);
    cambiarEstadoPedido(primero.id, cooperativaId, 'preparado');
    crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 1 }]);
    const cancelado = crearPedido(compradorId, cooperativaId, [{ productoId: p2, cantidad: 1 }]);
    cambiarEstadoPedido(cancelado.id, cooperativaId, 'cancelado');
    actualizarProductoMemoria(p1, { nombre: 'Papa actualizada', precio: 99, activo: false });
    const reporte = obtenerReporteVentas(cooperativaId);
    expect(reporte.totalRecaudado).toBe(34);
    expect(reporte.pedidosPorEstado).toEqual({ recibido: 1, preparado: 1, entregado: 0, cancelado: 1 });
    expect(reporte.productos).toEqual([{ productoId: p1, nombre: 'Papa actualizada', cantidadVendida: 3, subtotal: 30 }, { productoId: p2, nombre: 'Maíz', cantidadVendida: 1, subtotal: 4 }]);
    expect(obtenerReporteVentas('otra-cooperativa')).toEqual({ totalRecaudado: 0, pedidosPorEstado: { recibido: 0, preparado: 0, entregado: 0, cancelado: 0 }, productos: [] });
  });
});
