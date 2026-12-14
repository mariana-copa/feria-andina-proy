import type { Producto } from "./types";

// Cooperativas reales de la Quebrada y la Puna para el catálogo inicial.
export const COOPERATIVAS_SEMILLA = [
  { id: "coop-1", nombre: "CAUQUEVA", localidad: "Maimará, Quebrada de Humahuaca" },
  { id: "coop-2", nombre: "Cooperativa P.U.N.H.A.", localidad: "Abra Pampa, Puna jujeña" },
];

// Productos representativos para poblar y probar distintos estados del catálogo.
export const PRODUCTOS_SEMILLA: Producto[] = [
  { id: "producto-1", cooperativaId: "coop-1", nombre: "Papas andinas", descripcion: "Papas de variedades andinas cultivadas en la Quebrada.", precio: 3200, stock: 12, imagenUrl: "/imagenes/papa-collareja.jpeg" },
  { id: "producto-2", cooperativaId: "coop-1", nombre: "Quinua de la Quebrada", descripcion: "Grano andino producido por familias agricultoras.", precio: 4500, stock: 3, imagenUrl: "/imagenes/quinua.jpeg" },
  { id: "producto-3", cooperativaId: "coop-1", nombre: "Maíz andino", descripcion: null, precio: 2800, stock: 0, imagenUrl: "/imagenes/maiz-andino.jpeg" },
  { id: "producto-4", cooperativaId: "coop-2", nombre: "Aguayo tejido en telar", descripcion: "Tejido artesanal en fibra de llama.", precio: 28000, stock: 4, imagenUrl: "/imagenes/aguayo-telar.jpeg" },
  { id: "producto-5", cooperativaId: "coop-2", nombre: "Chal de lana de llama", descripcion: "Prenda tejida artesanalmente en la Puna.", precio: 19500, stock: 2, imagenUrl: "/imagenes/chal-llama.jpeg" },
  { id: "producto-6", cooperativaId: "coop-2", nombre: "Pieza textil artesanal", descripcion: "Pieza elaborada en telar tradicional.", precio: 12500, stock: 5, imagenUrl: null },
];
