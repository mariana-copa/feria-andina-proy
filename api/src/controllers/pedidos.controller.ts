import type { NextFunction, Request, Response } from 'express';
import { ErrorPedido, cambiarEstadoPedido, crearPedido, listarPedidos, obtenerPedido } from '../services/pedidos.service.js';
import { obtenerReporteVentas } from '../services/reportes.service.js';

function responderError(error: unknown, res: Response, next: NextFunction): void {
  if (error instanceof ErrorPedido) { res.status(error.codigo).json({ error: error.message }); return; }
  next(error);
}

// Crea un pedido confirmado para el comprador autenticado.
export async function crearPedidoController(req: Request, res: Response, next: NextFunction): Promise<void> {
  const input = req.crearPedidoInput;
  const identidad = req.usuario;
  if (input === undefined || identidad === undefined) { res.status(400).json({ error: 'Solicitud inválida' }); return; }
  try { const pedido = await crearPedido(identidad.usuarioId, input.cooperativaId, input.detalles); res.status(201).json({ id: pedido.id, estado: pedido.estado, total: pedido.total, creadoEn: pedido.creadoEn }); }
  catch (error: unknown) { responderError(error, res, next); }
}

// Devuelve el pedido cuando el usuario autenticado tiene acceso.
export async function obtenerPedidoController(req: Request, res: Response, next: NextFunction): Promise<void> {
  const id = req.pedidoId; const identidad = req.usuario;
  if (id === undefined || identidad === undefined) { res.status(400).json({ error: 'Solicitud inválida' }); return; }
  try { res.status(200).json(await obtenerPedido(id, identidad.usuarioId, identidad.cooperativaId)); }
  catch (error: unknown) { responderError(error, res, next); }
}

// Devuelve los pedidos que corresponden al rol y la identidad autenticados.
export async function listarPedidosController(req: Request, res: Response, next: NextFunction): Promise<void> {
  const identidad = req.usuario;
  if (identidad === undefined) { res.status(401).json({ error: 'No autenticado' }); return; }
  try { res.status(200).json(await listarPedidos(identidad.rol, identidad.usuarioId, identidad.cooperativaId, req.listarPedidosQuery?.estado)); }
  catch (error: unknown) { responderError(error, res, next); }
}

// Actualiza el estado de un pedido de la cooperativa autenticada.
export async function cambiarEstadoPedidoController(req: Request, res: Response, next: NextFunction): Promise<void> {
  const input = req.cambiarEstadoInput; const identidad = req.usuario;
  if (input === undefined || identidad === undefined) { res.status(400).json({ error: 'Solicitud inválida' }); return; }
  try { res.status(200).json(await cambiarEstadoPedido(input.id, identidad.cooperativaId, input.estado)); }
  catch (error: unknown) { responderError(error, res, next); }
}

// Devuelve el reporte de ventas del perfil cooperativa autenticado.
export async function obtenerReporteVentasController(req: Request, res: Response, next: NextFunction): Promise<void> {
  const identidad = req.usuario;
  if (identidad === undefined) { res.status(401).json({ error: 'No autenticado' }); return; }
  if (identidad.cooperativaId === null) { res.status(403).json({ error: 'No tiene permisos para acceder a este recurso' }); return; }
  try { res.status(200).json(await obtenerReporteVentas(identidad.cooperativaId, req.reporteVentasQuery?.desde, req.reporteVentasQuery?.hasta)); }
  catch (error: unknown) { responderError(error, res, next); }
}
