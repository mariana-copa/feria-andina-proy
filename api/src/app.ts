import express from 'express';
import cors from 'cors';
import { productosRouter } from './routes/productos.js';

export const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/productos', productosRouter);
