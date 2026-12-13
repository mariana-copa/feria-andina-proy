export interface Producto {
  id: string;
  cooperativaId: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
}

export type EstadoCatalogo = "idle" | "loading" | "succeeded" | "failed";

export interface CatalogoState {
  productos: Producto[];
  estado: EstadoCatalogo;
  error: string | null;
}
