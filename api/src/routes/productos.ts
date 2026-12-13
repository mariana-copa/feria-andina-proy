import { Router } from 'express';
import { obtenerProductos } from '../controllers/productos.controller.js';
import { validarConsultaProductos } from '../validations/productos.validation.js';

export const productosRouter = Router();
productosRouter.get('/', validarConsultaProductos, obtenerProductos);
