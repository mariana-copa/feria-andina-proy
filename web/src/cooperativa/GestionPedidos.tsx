import { useEffect, useState } from "react";
import { cambiarEstadoPedido, cargarPedidosCooperativa } from "./cooperativaSlice";
import type { EstadoEditablePedido, EstadoPedido } from "./cooperativaSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import styles from "./PanelCooperativa.module.css";

const filtros: Array<{ valor: "todos" | EstadoPedido; etiqueta: string }> = [
  { valor: "todos", etiqueta: "Todos" },
  { valor: "recibido", etiqueta: "Recibidos" },
  { valor: "preparado", etiqueta: "Preparados" },
  { valor: "entregado", etiqueta: "Entregados" },
  { valor: "cancelado", etiqueta: "Cancelados" },
];

const etiquetasEstado: Record<EstadoPedido, string> = {
  recibido: "Recibido", preparado: "Preparado", entregado: "Entregado", cancelado: "Cancelado",
};

// Muestra los pedidos recibidos por la cooperativa y permite avanzar su estado.
export function GestionPedidos() {
  const dispatch = useAppDispatch();
  const { pedidos, estado, error, pedidoActualizandoId, productos } = useAppSelector((state) => state.cooperativa);
  const [filtro, setFiltro] = useState<"todos" | EstadoPedido>("todos");

  useEffect(() => {
    void dispatch(cargarPedidosCooperativa());
  }, [dispatch]);

  const cambiarEstado = (id: string, nuevoEstado: EstadoEditablePedido) => {
    void dispatch(cambiarEstadoPedido({ id, estado: nuevoEstado }));
  };

  return (
    <section className={styles.marco} aria-labelledby="pedidos-titulo">
      <header className={styles.encabezado}>
        <div>
          <p className={styles.origen}>Pedidos de tu cooperativa</p>
          <h1 id="pedidos-titulo">Gestión de pedidos</h1>
        </div>
      </header>

      <div className={styles.controles}>
        <label htmlFor="filtro-pedidos">Filtrar pedidos</label>
        <select id="filtro-pedidos" value={filtro} onChange={(evento) => setFiltro(evento.target.value as typeof filtro)}>
          {filtros.map((opcion) => <option key={opcion.valor} value={opcion.valor}>{opcion.etiqueta}</option>)}
        </select>
      </div>

      {error && <p className={styles.error} role="alert">{error}</p>}
      {estado === "loading" && <p className={styles.aviso} role="status">Cargando los pedidos…</p>}
      {estado === "succeeded" && pedidos.length === 0 && (
        <p className={styles.aviso}>Todavía no hay pedidos para mostrar.</p>
      )}
      {estado === "succeeded" && pedidos.length > 0 && (
        <div className={styles.lista}>
          {pedidos.filter((pedido) => filtro === "todos" || pedido.estado === filtro).map((pedido) => (
            <article className={styles.pedido} key={pedido.id}>
              <div className={styles.cabeceraPedido}>
                <div>
                  <h2>Pedido #{pedido.id.slice(-8).toUpperCase()}</h2>
                  <time dateTime={pedido.creadoEn}>{new Date(pedido.creadoEn).toLocaleString("es-AR")}</time>
                </div>
                <span className={`${styles.estado} ${styles[pedido.estado]}`}>{etiquetasEstado[pedido.estado]}</span>
              </div>
              <ul className={styles.detalles}>
                {pedido.detalles.map((detalle, indice) => (
                  <li key={`${pedido.id}-${detalle.productoId}-${indice}`}>
                    <span>{detalle.productoNombre ?? productos.find((producto) => producto.id === detalle.productoId)?.nombre ?? `Producto ${detalle.productoId.slice(-8).toUpperCase()}`} · {detalle.cantidad} unidades</span>
                    <span>{new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(detalle.precioUnitario)} c/u</span>
                  </li>
                ))}
              </ul>
              <p className={styles.total}>Total <strong>{new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(pedido.total)}</strong></p>
              <div className={styles.acciones}>
                {pedido.estado === "recibido" && <>
                  <button type="button" disabled={pedidoActualizandoId === pedido.id} onClick={() => cambiarEstado(pedido.id, "preparado")}>Marcar como preparado</button>
                  <button type="button" className={styles.cancelar} disabled={pedidoActualizandoId === pedido.id} onClick={() => cambiarEstado(pedido.id, "cancelado")}>Cancelar pedido</button>
                </>}
                {pedido.estado === "preparado" && <>
                  <button type="button" disabled={pedidoActualizandoId === pedido.id} onClick={() => cambiarEstado(pedido.id, "entregado")}>Marcar como entregado</button>
                  <button type="button" className={styles.cancelar} disabled={pedidoActualizandoId === pedido.id} onClick={() => cambiarEstado(pedido.id, "cancelado")}>Cancelar pedido</button>
                </>}
                {(pedido.estado === "entregado" || pedido.estado === "cancelado") && (
                  <span className={styles.final}>Pedido {etiquetasEstado[pedido.estado].toLowerCase()}</span>
                )}
              </div>
            </article>
          ))}
          {pedidos.filter((pedido) => filtro === "todos" || pedido.estado === filtro).length === 0 && (
            <p className={styles.aviso}>No hay pedidos con ese estado.</p>
          )}
        </div>
      )}
    </section>
  );
}
