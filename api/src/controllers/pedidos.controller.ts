import type { NextFunction, Request, Response } from 'express';
import { ErrorPedido, cambiarEstadoPedido, crearPedido, obtenerPedido } from '../services/pedidos.service.js';

function responderError(error: unknown, res: Response, next: NextFunction): void {
  if (error instanceof ErrorPedido) { res.status(error.codigo).json({ error: error.message }); return; }
  next(error);
}

// Crea un pedido confirmado para el comprador autenticado.
export function crearPedidoController(req: Request, res: Response, next: NextFunction): void {
  const input = req.crearPedidoInput;
  const identidad = req.usuario;
  if (input === undefined || identidad === undefined) { res.status(400).json({ error: 'Solicitud inválida' }); return; }
  try { const pedido = crearPedido(identidad.usuarioId, input.cooperativaId, input.detalles); res.status(201).json({ id: pedido.id, estado: pedido.estado, total: pedido.total, creadoEn: pedido.creadoEn }); }
  catch (error: unknown) { responderError(error, res, next); }
}

// Devuelve el pedido cuando el usuario autenticado tiene acceso.
export function obtenerPedidoController(req: Request, res: Response, next: NextFunction): void {
  const id = req.pedidoId; const identidad = req.usuario;
  if (id === undefined || identidad === undefined) { res.status(400).json({ error: 'Solicitud inválida' }); return; }
  try { res.status(200).json(obtenerPedido(id, identidad.usuarioId, identidad.cooperativaId)); }
  catch (error: unknown) { responderError(error, res, next); }
}

// Actualiza el estado de un pedido de la cooperativa autenticada.
export function cambiarEstadoPedidoController(req: Request, res: Response, next: NextFunction): void {
  const input = req.cambiarEstadoInput; const identidad = req.usuario;
  if (input === undefined || identidad === undefined) { res.status(400).json({ error: 'Solicitud inválida' }); return; }
  try { res.status(200).json(cambiarEstadoPedido(input.id, identidad.cooperativaId, input.estado)); }
  catch (error: unknown) { responderError(error, res, next); }
}
