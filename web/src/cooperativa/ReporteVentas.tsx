import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { obtenerReporteVentas } from "./cooperativaSlice";
import styles from "./ReporteVentas.module.css";

const formatoMoneda = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });

// Presenta ventas, estados de pedidos y productos de la cooperativa.
export function ReporteVentas() {
  const dispatch = useAppDispatch();
  const { reporte, estadoReporte, errorReporte, productos } = useAppSelector((state) => state.cooperativa);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [periodo, setPeriodo] = useState("Todo el período");
  const [errorRango, setErrorRango] = useState<string | null>(null);

  useEffect(() => { void dispatch(obtenerReporteVentas()); }, [dispatch]);

  // Convierte fechas inclusivas del calendario en límites UTC para la consulta.
  function consultar(inicio: string, fin: string, etiqueta: string) {
    if (inicio && fin && inicio > fin) {
      setErrorRango("La fecha Desde debe ser anterior o igual a Hasta.");
      return;
    }
    setErrorRango(null);
    setDesde(inicio);
    setHasta(fin);
    setPeriodo(etiqueta);
    void dispatch(obtenerReporteVentas({
      ...(inicio ? { desde: `${inicio}T00:00:00.000Z` } : {}),
      ...(fin ? { hasta: `${fin}T23:59:59.999Z` } : {}),
    }));
  }

  // Calcula el período del atajo y consulta el reporte.
  function aplicarAtajo(atajo: "Todo" | "Hoy" | "Últimos 7 días" | "Este mes") {
    const hoy = new Date().toISOString().slice(0, 10);
    if (atajo === "Todo") { consultar("", "", "Todo el período"); return; }
    if (atajo === "Hoy") { consultar(hoy, hoy, "Hoy"); return; }
    if (atajo === "Últimos 7 días") {
      const inicio = new Date(`${hoy}T00:00:00.000Z`);
      inicio.setUTCDate(inicio.getUTCDate() - 6);
      consultar(inicio.toISOString().slice(0, 10), hoy, "Últimos 7 días");
      return;
    }
    consultar(`${hoy.slice(0, 7)}-01`, hoy, "Este mes");
  }

  const estados = reporte?.pedidosPorEstado;
  const pedidosActivos = estados ? estados.recibido + estados.preparado + estados.entregado : 0;
  const totalEstados = estados ? estados.recibido + estados.preparado + estados.entregado + estados.cancelado : 0;
  const destacado = reporte?.productos[0];

  return (
    <section className={styles.marco} aria-labelledby="titulo-reporte">
      <header className={styles.encabezado}><h1 id="titulo-reporte">Reporte de Ventas</h1><p>Un resumen de lo vendido por tu cooperativa.</p></header>
      <form className={styles.filtros} onSubmit={(evento) => { evento.preventDefault(); consultar(desde, hasta, desde || hasta ? `${desde || "Inicio"} al ${hasta || "hoy"}` : "Todo el período"); }}>
        <div className={styles.atajos} aria-label="Períodos rápidos">
          {(["Todo", "Hoy", "Últimos 7 días", "Este mes"] as const).map((atajo) => <button key={atajo} type="button" onClick={() => aplicarAtajo(atajo)}>{atajo}</button>)}
        </div>
        <label>Desde<input type="date" value={desde} onChange={(evento) => setDesde(evento.target.value)} /></label>
        <label>Hasta<input type="date" value={hasta} onChange={(evento) => setHasta(evento.target.value)} /></label>
        <button className={styles.filtrar} type="submit">Filtrar</button>
        <p className={styles.periodo} aria-live="polite">Período: <strong>{periodo}</strong></p>
      </form>
      {errorRango && <p className={styles.error} role="alert">{errorRango}</p>}
      {estadoReporte === "loading" && <p role="status">Cargando reporte de ventas…</p>}
      {estadoReporte === "failed" && <p className={styles.error} role="alert">{errorReporte}</p>}
      {reporte && <>
        <div className={styles.kpis}>
          <article className={styles.kpi}><h2>Ventas totales</h2><p>{formatoMoneda.format(reporte.totalRecaudado)}</p></article>
          <article className={styles.kpi}><h2>Pedidos del período</h2><p>{pedidosActivos}</p>{estados && estados.recibido + estados.preparado > 0 && <small>{estados.recibido + estados.preparado} pendientes de entrega</small>}</article>
          <article className={styles.kpi}><h2>Ticket promedio</h2><p>{formatoMoneda.format(pedidosActivos ? reporte.totalRecaudado / pedidosActivos : 0)}</p></article>
        </div>
        <div className={styles.resumen}>
          <article className={styles.destacado}><h2>Producto más vendido</h2>{destacado ? <><span className={styles.insignia}>#1 Más vendido</span><h3>{destacado.nombre}</h3><p>{destacado.cantidadVendida} unidades vendidas</p><strong>{formatoMoneda.format(destacado.subtotal)}</strong></> : <p>Aún no hay ventas en este período.</p>}</article>
          <article className={styles.estado}><h2>Estado de pedidos</h2>{([
            ["Entregados", estados?.entregado ?? 0, styles.entregado], ["Recibidos", estados?.recibido ?? 0, styles.recibido], ["Preparados", estados?.preparado ?? 0, styles.preparado], ["Cancelados", estados?.cancelado ?? 0, styles.cancelado],
          ] as const).map(([nombre, cantidad, clase]) => <div className={styles.filaEstado} key={nombre}><div><span className={nombre === "Recibidos" && cantidad > 0 ? styles.alertaEstado : ""}>{nombre}</span><strong>{cantidad}</strong></div><div className={styles.trazo}><span className={clase} style={{ width: `${totalEstados ? (cantidad / totalEstados) * 100 : 0}%` }} /></div></div>)}</article>
        </div>
        <section className={styles.ranking}><h2>Productos más vendidos</h2>{reporte.productos.length ? <ol>{reporte.productos.map((producto) => {
          const productoLocal = productos.find((item) => item.id === producto.productoId);
          return <li key={producto.productoId}><strong className={styles.nombre}>{producto.nombre}</strong><span>{producto.cantidadVendida} unidades</span><span className={styles.subtotal}>{formatoMoneda.format(producto.subtotal)}</span>{productoLocal && <span className={productoLocal.stock === 5 ? styles.critico : productoLocal.stock <= 10 ? styles.bajo : ""}>Stock: {productoLocal.stock}{productoLocal.stock === 5 ? " (Crítico)" : productoLocal.stock <= 10 ? " (Bajo)" : ""}</span>}</li>;
        })}</ol> : <p>Todavía no hay productos vendidos en este período.</p>}</section>
      </>}
    </section>
  );
}
