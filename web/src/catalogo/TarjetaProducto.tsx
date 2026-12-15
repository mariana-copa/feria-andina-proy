import type { Producto } from "./types";
import estilos from "./TarjetaProducto.module.css";
import { COOPERATIVAS_SEMILLA } from "./productosSemilla";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { agregarProducto } from "../carrito/carritoSlice";

const formatoPrecio = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

/** Muestra un producto y permite agregarlo. @example <TarjetaProducto producto={producto} /> */
export function TarjetaProducto({ producto }: { producto: Producto }) {
  const dispatch = useAppDispatch();
  const cooperativaSemilla = COOPERATIVAS_SEMILLA.find((item) => item.id === producto.cooperativaId);
  const nombreCooperativa = producto.cooperativaNombre ?? cooperativaSemilla?.nombre ?? "Cooperativa";
  const localidadCooperativa = producto.cooperativaLocalidad ?? cooperativaSemilla?.localidad;
  const agregado = useAppSelector((state) => state.carrito.mensajeProductoId === producto.id);
  const stockNoDisponible = useAppSelector((state) => state.carrito.stockNoDisponibleProductoId === producto.id);
  const intentoStockNoDisponible = useAppSelector((state) => state.carrito.intentoStockNoDisponible);
  return (
    <article className={estilos.tarjeta}>
      {producto.imagenUrl ? <img className={estilos.foto} src={producto.imagenUrl} alt={producto.nombre} loading="lazy" /> : <div className={estilos.sinFoto} role="img" aria-label={`Sin foto de ${producto.nombre}`}><span>Hecho en la feria</span></div>}
      <div className={estilos.detalle}>
        <h2 title={producto.nombre}>{producto.nombre}</h2>
        <p className={estilos.cooperativa}>{nombreCooperativa}</p>
        {localidadCooperativa && <p className={estilos.cooperativa}>{localidadCooperativa}</p>}
        <p className={estilos.precio}>{formatoPrecio.format(producto.precio)}</p>
        <p className={producto.stock <= 0 ? estilos.sinStock : estilos.stock}>{producto.stock <= 0 ? "Sin stock" : `Disponible: ${producto.stock}`}</p>
        <div className={estilos.accion}>
          <button className={estilos.boton} type="button" onClick={() => dispatch(agregarProducto(producto))}>{agregado ? "Agregado al carrito" : "Agregar al carrito"}</button>
          {stockNoDisponible && <span key={intentoStockNoDisponible} className={estilos.avisoStock} role="alert">Stock no disponible</span>}
        </div>
      </div>
    </article>
  );
}
