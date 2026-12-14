import { useEffect, useMemo, useState } from "react";
import { COOPERATIVAS_SEMILLA } from "./productosSemilla";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { cargarProductos } from "./catalogoSlice";
import { TarjetaProducto } from "./TarjetaProducto";
import estilos from "./Catalogo.module.css";

// Presenta productos y controles del catálogo de la feria.
export function Catalogo() {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector((state) => state.catalogo);
  const [cooperativa, setCooperativa] = useState("todas");
  const [orden, setOrden] = useState("nombre");

  useEffect(() => {
    void dispatch(cargarProductos(COOPERATIVAS_SEMILLA[0]?.id ?? "550e8400-e29b-41d4-a716-446655440000"));
  }, [dispatch]);

  const productosVisibles = useMemo(() => {
    const filtrados = productos.filter((producto) => cooperativa === "todas" || producto.cooperativaId === cooperativa);
    return [...filtrados].sort((a, b) => orden === "precio" ? a.precio - b.precio : a.nombre.localeCompare(b.nombre, "es"));
  }, [productos, cooperativa, orden]);

  return (
    <section className={estilos.marco} aria-labelledby="titulo-catalogo">
      <header className={estilos.encabezado}>
        <div><p className={estilos.origen}>Quebrada y Puna · cooperativas productoras</p><h1 id="titulo-catalogo">Productos de la feria</h1></div>
        <p className={estilos.bajada}>Elegí lo que necesitás y mirá quién lo hizo.</p>
      </header>
      <div className={estilos.controles}>
        <label>Cooperativa<select value={cooperativa} onChange={(evento) => setCooperativa(evento.target.value)}><option value="todas">Todas las cooperativas</option>{COOPERATIVAS_SEMILLA.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></label>
        <label>Ordenar por<select value={orden} onChange={(evento) => setOrden(evento.target.value)}><option value="nombre">Nombre</option><option value="precio">Precio, menor a mayor</option><option value="cercania" disabled>Cercanía (faltan direcciones)</option></select></label>
        <p className={estilos.cercania}>La cercanía estará disponible cuando haya direcciones cargadas.</p>
      </div>
      {estado === "loading" && <p role="status">Cargando catálogo…</p>}
      {estado === "failed" && <p role="alert">{error ?? "No se pudo cargar el catálogo."}</p>}
      {productosVisibles.length === 0 && estado !== "loading" && <p className={estilos.vacio}>Todavía no hay productos para mostrar.</p>}
      <div className={estilos.catalogo}>{productosVisibles.map((producto) => <TarjetaProducto key={producto.id} producto={producto} />)}</div>
    </section>
  );
}
