import { Router } from 'express';
import { actualizarProducto, crearProducto, obtenerProductos, obtenerProductosPropios } from '../controllers/productos.controller.js';
import { validarCrearProducto, validarConsultaProductos, validarEditarProducto } from '../validations/productos.validation.js';
import { autenticar, autorizarRol } from '../middlewares/auth.middleware.js';

export const productosRouter = Router();
productosRouter.get('/', validarConsultaProductos, obtenerProductos);
productosRouter.get('/mios', autenticar, autorizarRol('cooperativa'), obtenerProductosPropios);
productosRouter.post('/', autenticar, autorizarRol('cooperativa'), validarCrearProducto, crearProducto);
productosRouter.patch('/:id', autenticar, autorizarRol('cooperativa'), validarEditarProducto, actualizarProducto);
