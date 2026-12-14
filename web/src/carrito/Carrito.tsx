import { useAppDispatch, useAppSelector } from "../store/hooks";
import { hacerPedido, cambiarCantidad, quitarProducto, seleccionarTotalCarrito } from "./carritoSlice";
import estilos from "./Carrito.module.css";
import { COOPERATIVAS_SEMILLA } from "../catalogo/productosSemilla";

const moneda = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

// Permite revisar cantidades y enviar el pedido de la cooperativa.
export function Carrito() {
  const dispatch = useAppDispatch();
  const { lineas, estadoPedido, error, pedidoId } = useAppSelector((state) => state.carrito);
  const usuario = useAppSelector((state) => state.auth.usuario);
  const total = useAppSelector(seleccionarTotalCarrito);
  const cooperativaUnica = new Set(lineas.map(({ producto }) => producto.cooperativaId)).size <= 1;
  return <section className={estilos.carrito} aria-labelledby="titulo-carrito">
    <h2 id="titulo-carrito">Tu carrito</h2>
    {lineas.length === 0 && estadoPedido !== "succeeded" && <p>Todavía no agregaste productos. Ver catálogo.</p>}
    {lineas.map(({ producto, cantidad }) => <article className={estilos.linea} key={producto.id}>
      <div><h3>{producto.nombre}</h3><p>{COOPERATIVAS_SEMILLA.find((cooperativa) => cooperativa.id === producto.cooperativaId)?.nombre ?? "Cooperativa"}</p><p>{moneda.format(producto.precio)} cada uno</p></div>
      <label>Cantidad<input aria-label={`Cantidad de ${producto.nombre}`} type="number" min="1" max={producto.stock} value={cantidad} onChange={(evento) => dispatch(cambiarCantidad({ productoId: producto.id, cantidad: Number(evento.target.value) }))} /></label>
      <button type="button" onClick={() => dispatch(quitarProducto(producto.id))}>Quitar</button>
    </article>)}
    {lineas.length > 0 && <><p className={estilos.total}>Total <strong>{moneda.format(total)}</strong></p>
      {!usuario && <p>Iniciá sesión como comprador para hacer el pedido.</p>}
      {!cooperativaUnica && <p>Hacé un pedido por cooperativa. Separá los productos para continuar.</p>}
      <button type="button" disabled={!usuario || !cooperativaUnica || estadoPedido === "loading"} onClick={() => void dispatch(hacerPedido())}>{estadoPedido === "loading" ? "Enviando pedido…" : "Hacer pedido"}</button></>}
    {estadoPedido === "stock" && <p role="alert">{error}</p>}
    {estadoPedido === "failed" && <p role="alert">{error}</p>}
    {estadoPedido === "succeeded" && <p role="status">Pedido creado{pedidoId ? ` · ${pedidoId}` : ""}. La cooperativa recibió tu pedido.</p>}
  </section>;
}
