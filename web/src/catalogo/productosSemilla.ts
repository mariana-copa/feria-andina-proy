import type { Producto } from "./types";

// Cooperativas reales de la Quebrada y la Puna para el catálogo inicial.
export const COOPERATIVAS_SEMILLA = [
  { id: "550e8400-e29b-41d4-a716-446655440000", nombre: "CAUQUEVA", localidad: "Maimará, Quebrada de Humahuaca" },
];

// Productos representativos para poblar y probar distintos estados del catálogo.
export const PRODUCTOS_SEMILLA: Producto[] = [
  { id: "550e8400-e29b-41d4-a716-446655440010", cooperativaId: "550e8400-e29b-41d4-a716-446655440000", nombre: "Papas andinas", descripcion: "Papas de variedades andinas cultivadas en la Quebrada.", precio: 3200, stock: 12, imagenUrl: "/imagenes/papa-collareja.jpeg" },
  { id: "550e8400-e29b-41d4-a716-446655440011", cooperativaId: "550e8400-e29b-41d4-a716-446655440000", nombre: "Quinua de la Quebrada", descripcion: "Grano andino producido por familias agricultoras.", precio: 4500, stock: 3, imagenUrl: "/imagenes/quinua.jpeg" },
  { id: "550e8400-e29b-41d4-a716-446655440012", cooperativaId: "550e8400-e29b-41d4-a716-446655440000", nombre: "Maíz andino", descripcion: null, precio: 2800, stock: 8, imagenUrl: "/imagenes/maiz-andino.jpeg" },
  { id: "550e8400-e29b-41d4-a716-446655440013", cooperativaId: "550e8400-e29b-41d4-a716-446655440000", nombre: "Aguayo tejido en telar", descripcion: "Tejido artesanal en fibra de llama.", precio: 28000, stock: 4, imagenUrl: "/imagenes/aguayo-telar.jpeg" },
  { id: "550e8400-e29b-41d4-a716-446655440014", cooperativaId: "550e8400-e29b-41d4-a716-446655440000", nombre: "Chal de lana de llama", descripcion: "Prenda tejida artesanalmente en la Puna.", precio: 19500, stock: 2, imagenUrl: "/imagenes/chal-llama.jpeg" },
  { id: "550e8400-e29b-41d4-a716-446655440015", cooperativaId: "550e8400-e29b-41d4-a716-446655440000", nombre: "Pieza textil artesanal", descripcion: "Pieza elaborada en telar tradicional.", precio: 12500, stock: 5, imagenUrl: null },
];
