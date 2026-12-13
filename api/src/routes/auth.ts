import { Router } from 'express';
import { login } from '../controllers/auth.controller.js';
import { validarLogin } from '../validations/auth.validation.js';

export const authRouter = Router();
authRouter.post('/login', validarLogin, login);
