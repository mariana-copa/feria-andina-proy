import express from 'express';
import cors from 'cors';
import { productosRouter } from './routes/productos.js';
import { authRouter } from './routes/auth.js';
import { pedidosRouter } from './routes/pedidos.js';

export const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/productos', productosRouter);
app.use('/api/auth', authRouter);
app.use('/api/pedidos', pedidosRouter);
