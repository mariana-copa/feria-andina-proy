import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { cargarProductos } from "./catalogoSlice";
import estilos from "./Catalogo.module.css";
import { TarjetaProducto } from "./TarjetaProducto";

// Carga y presenta los productos de la cooperativa indicada.
export function Catalogo({ cooperativaId }: { cooperativaId: string }) {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector((state) => state.catalogo);

  useEffect(() => {
    void dispatch(cargarProductos(cooperativaId));
  }, [cooperativaId, dispatch]);

  if (estado === "loading" || estado === "idle") {
    return <p role="status">Cargando catálogo...</p>;
  }

  if (estado === "failed") {
    return <p role="alert">{error ?? "No se pudo cargar el catálogo."}</p>;
  }

  if (productos.length === 0) {
    return <p>Este catálogo no tiene productos.</p>;
  }

  return (
    <section className={estilos.catalogo} aria-label="Catálogo de productos">
      {productos.map((producto) => (
        <TarjetaProducto key={producto.id} producto={producto} />
      ))}
    </section>
  );
}
