import type { Producto } from "./types";

// Cooperativas reales de la Quebrada y la Puna para el catálogo inicial.
export const COOPERATIVAS_SEMILLA = [
  { id: "550e8400-e29b-41d4-a716-446655440000", nombre: "CAUQUEVA", localidad: "Maimará, Quebrada de Humahuaca" },
  { id: "550e8400-e29b-41d4-a716-446655440100", nombre: "Cooperativa P.U.N.H.A.", localidad: "Puna" },
  { id: "550e8400-e29b-41d4-a716-446655440200", nombre: "Cooperativa El Churqui", localidad: "Quebrada de Humahuaca" },
];

// Productos representativos para poblar y probar distintos estados del catálogo.
const productosBase: Producto[] = [
  { id: "550e8400-e29b-41d4-a716-446655440010", cooperativaId: "550e8400-e29b-41d4-a716-446655440000", cooperativaNombre: "CAUQUEVA", cooperativaLocalidad: "Maimará", nombre: "Papas andinas", descripcion: "Papas de variedades andinas cultivadas en la Quebrada.", precio: 3200, stock: 12, imagenUrl: "/imagenes/papa-collareja.jpeg" },
  { id: "550e8400-e29b-41d4-a716-446655440011", cooperativaId: "550e8400-e29b-41d4-a716-446655440000", nombre: "Quinua de la Quebrada", descripcion: "Grano andino producido por familias agricultoras.", precio: 4500, stock: 3, imagenUrl: "/imagenes/quinua.jpeg" },
  { id: "550e8400-e29b-41d4-a716-446655440012", cooperativaId: "550e8400-e29b-41d4-a716-446655440000", nombre: "Maíz andino", descripcion: null, precio: 2800, stock: 8, imagenUrl: "/imagenes/maiz-andino.jpeg" },
  { id: "550e8400-e29b-41d4-a716-446655440013", cooperativaId: "550e8400-e29b-41d4-a716-446655440000", nombre: "Aguayo tejido en telar", descripcion: "Tejido artesanal en fibra de llama.", precio: 28000, stock: 4, imagenUrl: "/imagenes/aguayo-telar.jpeg" },
  { id: "550e8400-e29b-41d4-a716-446655440014", cooperativaId: "550e8400-e29b-41d4-a716-446655440000", nombre: "Chal de lana de llama", descripcion: "Prenda tejida artesanalmente en la Puna.", precio: 19500, stock: 2, imagenUrl: "/imagenes/chal-llama.jpeg" },
  { id: "550e8400-e29b-41d4-a716-446655440015", cooperativaId: "550e8400-e29b-41d4-a716-446655440000", nombre: "Pieza textil artesanal", descripcion: "Pieza elaborada en telar tradicional.", precio: 12500, stock: 5, imagenUrl: null },
  { id: "550e8400-e29b-41d4-a716-446655440016", cooperativaId: "550e8400-e29b-41d4-a716-446655440100", nombre: "Harina de quinoa", descripcion: "Harina molida de quinoa de la Puna.", precio: 5200, stock: 7, imagenUrl: null },
  { id: "550e8400-e29b-41d4-a716-446655440017", cooperativaId: "550e8400-e29b-41d4-a716-446655440100", nombre: "Sal de la Puna", descripcion: "Sal natural de altura.", precio: 1800, stock: 10, imagenUrl: null },
  { id: "550e8400-e29b-41d4-a716-446655440018", cooperativaId: "550e8400-e29b-41d4-a716-446655440100", nombre: "Tejido puneño", descripcion: "Tejido artesanal en fibra natural.", precio: 22000, stock: 2, imagenUrl: null },
  { id: "550e8400-e29b-41d4-a716-446655440019", cooperativaId: "550e8400-e29b-41d4-a716-446655440200", nombre: "Dulce de cayote", descripcion: "Dulce regional elaborado artesanalmente.", precio: 3500, stock: 6, imagenUrl: null },
  { id: "550e8400-e29b-41d4-a716-446655440020", cooperativaId: "550e8400-e29b-41d4-a716-446655440200", nombre: "Miel de monte", descripcion: "Miel producida en la Quebrada.", precio: 4800, stock: 4, imagenUrl: null },
  { id: "550e8400-e29b-41d4-a716-446655440021", cooperativaId: "550e8400-e29b-41d4-a716-446655440200", nombre: "Arrope de tuna", descripcion: "Arrope tradicional de tuna.", precio: 3900, stock: 5, imagenUrl: null },
];

// Completa cada producto semilla con los datos de su cooperativa.
export const PRODUCTOS_SEMILLA: Producto[] = productosBase.map((producto) => {
  const cooperativa = COOPERATIVAS_SEMILLA.find((item) => item.id === producto.cooperativaId);
  return { ...producto, cooperativaNombre: cooperativa?.nombre ?? "Cooperativa", cooperativaLocalidad: cooperativa?.localidad ?? null };
});
