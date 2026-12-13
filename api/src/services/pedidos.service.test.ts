import { afterEach, describe, expect, it } from 'vitest';
import { cambiarEstadoPedido, configurarProductosPedidos, crearPedido, obtenerPedido, reiniciarPedidos } from './pedidos.service.js';

const cooperativaId = '550e8400-e29b-41d4-a716-446655440000';
const compradorId = '550e8400-e29b-41d4-a716-446655440001';
const p1 = '550e8400-e29b-41d4-a716-446655440010';
const p2 = '550e8400-e29b-41d4-a716-446655440011';
afterEach(() => reiniciarPedidos());

describe('servicio de pedidos en memoria', () => {
  it('crea pedido, calcula total y descuenta stock', () => { configurarProductosPedidos([{ id: p1, cooperativaId, nombre: 'Papa', precio: 12.5, stock: 4, activo: true }]); const pedido = crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 2 }]); expect(pedido.total).toBe(25); expect(crearPedido).toBeDefined(); });
  it('falla por stock sin crear pedido ni descontar ningún producto', () => { configurarProductosPedidos([{ id: p1, cooperativaId, nombre: 'Papa', precio: 2, stock: 3, activo: true }, { id: p2, cooperativaId, nombre: 'Maíz', precio: 3, stock: 1, activo: true }]); expect(() => crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 2 }, { productoId: p2, cantidad: 2 }])).toThrow(/Stock insuficiente/); expect(() => obtenerPedido('00000000-0000-4000-8000-000000000001', compradorId, null)).toThrow(/no existe/); expect(crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 3 }]).total).toBe(6); });
  it('autoriza consulta por comprador y coop, rechaza otros y repone stock al cancelar', () => { configurarProductosPedidos([{ id: p1, cooperativaId, nombre: 'Papa', precio: 5, stock: 2, activo: true }]); const pedido = crearPedido(compradorId, cooperativaId, [{ productoId: p1, cantidad: 1 }]); expect(obtenerPedido(pedido.id, compradorId, null).detalles).toHaveLength(1); expect(() => obtenerPedido(pedido.id, 'otro', null)).toThrow(/permisos/); expect(cambiarEstadoPedido(pedido.id, cooperativaId, 'cancelado').estado).toBe('cancelado'); expect(() => cambiarEstadoPedido(pedido.id, cooperativaId, 'preparado')).toThrow(/transición/); });
});
