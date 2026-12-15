import { useState } from "react";
import { GestionPedidos } from "./GestionPedidos";
import { GestionProductos } from "./GestionProductos";
import { ReporteVentas } from "./ReporteVentas";
import styles from "./PanelCooperativa.module.css";

type VistaCooperativa = "pedidos" | "productos" | "reporte";

// Organiza las secciones de gestión de la cooperativa.
export function PanelCooperativa() {
  const [vista, setVista] = useState<VistaCooperativa>("pedidos");

  return (
    <main className={styles.contenedorPanel}>
      <nav className={styles.navegacion} aria-label="Secciones de la cooperativa">
        <button type="button" aria-current={vista === "pedidos" ? "page" : undefined} onClick={() => setVista("pedidos")}>Pedidos</button>
        <button type="button" aria-current={vista === "productos" ? "page" : undefined} onClick={() => setVista("productos")}>Mis Productos</button>
        <button type="button" aria-current={vista === "reporte" ? "page" : undefined} onClick={() => setVista("reporte")}>Reporte de Ventas</button>
      </nav>
      {vista === "pedidos" && <GestionPedidos />}
      {vista === "productos" && <GestionProductos />}
      {vista === "reporte" && <ReporteVentas />}
    </main>
  );
}
