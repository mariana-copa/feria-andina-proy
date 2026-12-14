import { Router } from 'express';
import { cambiarEstadoPedidoController, crearPedidoController, listarPedidosController, obtenerPedidoController } from '../controllers/pedidos.controller.js';
import { autenticar, autorizarRol } from '../middlewares/auth.middleware.js';
import { validarCambioEstado, validarCrearPedido, validarListarPedidos, validarPedidoId } from '../validations/pedidos.validation.js';

export const pedidosRouter = Router();
pedidosRouter.post('/', autenticar, autorizarRol('comprador'), validarCrearPedido, crearPedidoController);
pedidosRouter.get('/', autenticar, autorizarRol('comprador', 'cooperativa'), validarListarPedidos, listarPedidosController);
pedidosRouter.get('/:id', autenticar, autorizarRol('comprador', 'cooperativa'), validarPedidoId, obtenerPedidoController);
pedidosRouter.patch('/:id/estado', autenticar, autorizarRol('cooperativa'), validarPedidoId, validarCambioEstado, cambiarEstadoPedidoController);
