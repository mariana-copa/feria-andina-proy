import type { Producto } from "./types";
import estilos from "./TarjetaProducto.module.css";
import { COOPERATIVAS_SEMILLA } from "./productosSemilla";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { agregarProducto } from "../carrito/carritoSlice";

const formatoPrecio = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

/** Muestra un producto y permite agregarlo. @example <TarjetaProducto producto={producto} /> */
export function TarjetaProducto({ producto }: { producto: Producto }) {
  const dispatch = useAppDispatch();
  const nombreCooperativa = COOPERATIVAS_SEMILLA.find((item) => item.id === producto.cooperativaId)?.nombre ?? "Cooperativa";
  const agregado = useAppSelector((state) => state.carrito.mensajeProductoId === producto.id);
  return (
    <article className={estilos.tarjeta}>
      {producto.imagenUrl ? <img className={estilos.foto} src={producto.imagenUrl} alt={producto.nombre} loading="lazy" /> : <div className={estilos.sinFoto} role="img" aria-label={`Sin foto de ${producto.nombre}`}><span>Hecho en la feria</span></div>}
      <div className={estilos.detalle}>
        <h2 title={producto.nombre}>{producto.nombre}</h2>
        <p className={estilos.cooperativa}>{nombreCooperativa}</p>
        <p className={estilos.precio}>{formatoPrecio.format(producto.precio)}</p>
        <p className={producto.stock <= 0 ? estilos.sinStock : estilos.stock}>{producto.stock <= 0 ? "Sin stock" : `Disponible: ${producto.stock}`}</p>
        <button className={estilos.boton} type="button" disabled={producto.stock <= 0} onClick={() => dispatch(agregarProducto(producto))}>{producto.stock <= 0 ? "Sin stock" : agregado ? "Agregado al carrito" : "Agregar al carrito"}</button>
      </div>
    </article>
  );
}
