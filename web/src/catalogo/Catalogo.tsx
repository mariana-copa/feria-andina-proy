import { useEffect, useMemo, useState } from "react";
import { COOPERATIVAS_SEMILLA } from "./productosSemilla";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { cargarProductos } from "./catalogoSlice";
import { TarjetaProducto } from "./TarjetaProducto";
import estilos from "./Catalogo.module.css";
const ubicacionesRuta: Record<string, number> = { "san salvador de jujuy": 0, maimara: 77, tilcara: 84, "abra pampa": 213 };

// Devuelve la posición aproximada de una localidad sobre la ruta norte-sur.
function distanciaRuta(localidad: string | null | undefined, referencia: string): number {
  const normalizar = (valor: string) =>
    (valor.split(",")[0] ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("es")
      .trim();
  const distancia = ubicacionesRuta[normalizar(localidad ?? "")] ?? Number.POSITIVE_INFINITY;
  const origen = ubicacionesRuta[normalizar(referencia)] ?? Number.POSITIVE_INFINITY;
  return Math.abs(distancia - origen);
}
// Presenta productos y controles del catálogo de la feria.
export function Catalogo() {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector((state) => state.catalogo);
  const usuario = useAppSelector((state) => state.auth.usuario);
  const [cooperativa, setCooperativa] = useState("todas");
  const [pagina, setPagina] = useState(1);
  const [orden, setOrden] = useState("nombre");

  useEffect(() => {
    void dispatch(cargarProductos({
      ...(cooperativa === "todas" ? {} : { cooperativaId: cooperativa }),
      pagina,
    }));
  }, [dispatch, cooperativa, pagina]);

  const productosVisibles = useMemo(() => {
    const filtrados = productos.filter((producto) => cooperativa === "todas" || producto.cooperativaId === cooperativa);
    return [...filtrados].sort((a, b) => {
      if (orden === "precio") return a.precio - b.precio;
      if (orden === "cercania" && usuario?.localidad) {
        const localidadComprador = usuario.localidad.trim().toLocaleLowerCase("es");
        const mismaLocalidad = (producto: typeof a) => producto.cooperativaLocalidad?.trim().toLocaleLowerCase("es") === localidadComprador;
        return Number(!mismaLocalidad(a)) - Number(!mismaLocalidad(b)) || distanciaRuta(a.cooperativaLocalidad, usuario.localidad) - distanciaRuta(b.cooperativaLocalidad, usuario.localidad) || a.nombre.localeCompare(b.nombre, "es");
      }
      return a.nombre.localeCompare(b.nombre, "es");
    });
  }, [productos, cooperativa, orden, usuario]);
  const puedeOrdenarPorCercania = usuario?.rol === "comprador" && Boolean(usuario.localidad?.trim());
  useEffect(() => {
   if (puedeOrdenarPorCercania) {
    setOrden("cercania");
  }
}, [puedeOrdenarPorCercania]);
  return (
    <section className={estilos.marco} aria-labelledby="titulo-catalogo">
      <header className={estilos.encabezado}>
        <div><p className={estilos.origen}>"Lo nuestro, producido en comunidad"</p><h1 id="titulo-catalogo">Productos de la feria</h1></div>
      </header>
      <div className={estilos.controles}>
        <label>Cooperativa<select value={cooperativa} onChange={(evento) => { setCooperativa(evento.target.value); setPagina(1); }}><option value="todas">Todas las cooperativas</option>{COOPERATIVAS_SEMILLA.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></label>
        <label>Ordenar por<select value={orden} onChange={(evento) => setOrden(evento.target.value)}><option value="nombre">Nombre</option><option value="precio">Precio, menor a mayor</option><option value="cercania" disabled={!puedeOrdenarPorCercania}>Cercanía</option></select></label>
        {!puedeOrdenarPorCercania}
      </div>
      {estado === "loading" && <p role="status">Cargando catálogo…</p>}
      {estado === "failed" && <p role="alert">{error ?? "No se pudo cargar el catálogo."}</p>}
      {productosVisibles.length === 0 && estado !== "loading" && <p className={estilos.vacio}>Todavía no hay productos para mostrar.</p>}
      <div className={estilos.catalogo}>{productosVisibles.map((producto) => <TarjetaProducto key={producto.id} producto={producto} />)}</div>
      <nav className={estilos.paginacion} aria-label="Paginación de productos">
        <button type="button" onClick={() => setPagina((paginaActual) => paginaActual - 1)} disabled={pagina === 1 || estado === "loading"}>Anterior</button>
        <span>Página {pagina}</span>
        <button type="button" onClick={() => setPagina((paginaActual) => paginaActual + 1)} disabled={productos.length < 20 || estado === "loading"}>Siguiente</button>
      </nav>
    </section>
  );
  
}
