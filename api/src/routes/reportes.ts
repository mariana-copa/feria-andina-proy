import { Router } from 'express';
import { obtenerReporteVentasController } from '../controllers/pedidos.controller.js';
import { autenticar, autorizarRol } from '../middlewares/auth.middleware.js';
import { validarReporteVentas } from '../validations/pedidos.validation.js';

// Registra los reportes disponibles para cooperativas.
export const reportesRouter = Router();
reportesRouter.get('/ventas', autenticar, autorizarRol('cooperativa'), validarReporteVentas, obtenerReporteVentasController);
