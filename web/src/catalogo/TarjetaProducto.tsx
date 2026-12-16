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
  const metadatoCooperativa = localidadCooperativa ? `${nombreCooperativa} · ${localidadCooperativa}` : nombreCooperativa;
  const agregado = useAppSelector((state) => state.carrito.mensajeProductoId === producto.id);
  
  const cantidadEnCarrito = useAppSelector((state) => {
  const linea = state.carrito.lineas?.find((item) => item.producto.id === producto.id);
  return linea ? linea.cantidad : 0;});
  const stockDisponible = producto.stock - cantidadEnCarrito;
  const sinStock = stockDisponible <= 0;

  return (
    <article className={estilos.tarjeta}>
      {producto.imagenUrl ? (
        <img className={estilos.foto} src={producto.imagenUrl} alt={producto.nombre} loading="lazy" />
      ) : (
        <div className={estilos.sinFoto} role="img" aria-label={`Sin foto de ${producto.nombre}`}>
          <span>Hecho en la feria</span>
        </div>
      )}
      <div className={estilos.detalle}>
        <h2 title={producto.nombre}>{producto.nombre}</h2>
        <p className={estilos.cooperativa}>{metadatoCooperativa}</p>
        <div className={estilos.descripcionEspacio}>
          {producto.descripcion?.trim() && (
            <p className={estilos.descripcion} title={producto.descripcion}>
              {producto.descripcion}
            </p>
          )}
        </div>
        <p className={estilos.precio}>{formatoPrecio.format(producto.precio)}</p>
        <p className={sinStock ? estilos.sinStock : estilos.stock}>
          {sinStock ? "Sin stock" : `Disponible: ${stockDisponible}`}
        </p>
        <div className={estilos.accion}>
          <button
            className={estilos.boton}
            type="button"
            disabled={sinStock}
            onClick={() => dispatch(agregarProducto(producto))}
          >
            {sinStock
              ? "Sin stock"
              : agregado
                ? "Agregado al carrito"
                : "Agregar al carrito"}
          </button>
        </div>
      </div>
    </article>
  );
}
