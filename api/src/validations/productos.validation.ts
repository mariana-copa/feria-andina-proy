import type { NextFunction, Request, Response } from 'express';

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface ProductosQuery {
  cooperativaId: string;
  pagina: number;
}

declare global {
  namespace Express {
    interface Request {
      productosQuery?: ProductosQuery;
    }
  }
}
// Valida que cooperativaId sea un UUID válido y pagina un entero positivo antes de pasar al controlador.
export function validarConsultaProductos(req: Request, res: Response, next: NextFunction): void {
  const { cooperativaId, pagina } = req.query;

  if (typeof cooperativaId !== 'string' || !uuidRegex.test(cooperativaId)) {
    res.status(400).json({ error: 'cooperativaId es obligatorio y debe tener formato UUID válido' });
    return;
  }

  let paginaValidada = 1;
  if (pagina !== undefined) {
    if (typeof pagina !== 'string' || !/^[1-9]\d*$/.test(pagina)) {
      res.status(400).json({ error: 'pagina debe ser un entero positivo' });
      return;
    }
    paginaValidada = Number(pagina);
    if (!Number.isSafeInteger(paginaValidada)) {
      res.status(400).json({ error: 'pagina debe ser un entero positivo' });
      return;
    }
  }

  req.productosQuery = { cooperativaId, pagina: paginaValidada };
  next();
}
