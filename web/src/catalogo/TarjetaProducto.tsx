import type { Producto } from "./types";
import estilos from "./TarjetaProducto.module.css";

/** Muestra nombre, precio y stock de un producto. Ejemplo: <TarjetaProducto producto={producto} />. */
export function TarjetaProducto({ producto }: { producto: Producto }) {
  return (
    <article className={estilos.tarjeta}>
      <h3>{producto.nombre}</h3>
      {producto.stock === 0 ? (
        <p>Sin stock</p>
      ) : (
        <>
          <p>{`$${new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(producto.precio)}`}</p>
          <p>Stock disponible: {producto.stock}</p>
        </>
      )}
    </article>
  );
}
