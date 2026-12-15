// @vitest-environment jsdom
import { configureStore } from "@reduxjs/toolkit";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import authReducer from "../store/authSlice";
import carritoReducer from "../carrito/carritoSlice";
import catalogoReducer from "../catalogo/catalogoSlice";
import cooperativaReducer from "./cooperativaSlice";
import { ReporteVentas } from "./ReporteVentas";

const reportePrueba = {
  totalRecaudado: 12000,
  pedidosPorEstado: { recibido: 1, preparado: 1, entregado: 2, cancelado: 1 },
  productos: [
    { productoId: "p1", nombre: "Manta de lana", cantidadVendida: 3, subtotal: 9000 },
    { productoId: "p2", nombre: "Cuenco de barro", cantidadVendida: 1, subtotal: 3000 },
  ],
};

// Renderiza el reporte con una sesión de cooperativa autenticada.
function renderReporte(respuesta: unknown = reportePrueba) {
  const store = configureStore({
    reducer: { auth: authReducer, carrito: carritoReducer, catalogo: catalogoReducer, cooperativa: cooperativaReducer },
    preloadedState: {
      auth: { token: "token-prueba", usuario: { id: "u1", email: "coop@feria.test", rol: "cooperativa" as const, cooperativaId: "c1" }, estado: "succeeded" as const, error: null },
    },
  });
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => respuesta });
  vi.stubGlobal("fetch", fetchMock);
  const renderizado = render(<Provider store={store}><ReporteVentas /></Provider>);
  return { store, fetchMock, ...renderizado };
}

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("ReporteVentas", () => {
  it("carga inicialmente y presenta KPIs, ticket promedio y producto destacado", async () => {
    const { fetchMock } = renderReporte();
    expect((await screen.findAllByText("Manta de lana")).length).toBe(2);
    expect(screen.getByText("Ventas totales").parentElement?.textContent).toContain("12.000,00");
    expect(screen.getByText("Pedidos del período").parentElement?.textContent).toContain("4");
    expect(screen.getByText("Ticket promedio").parentElement?.textContent).toContain("3.000,00");
    expect(screen.getByText("3 unidades vendidas")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith("/api/reportes/ventas", { headers: { Authorization: "Bearer token-prueba" } });
  });

  it("aplica atajos rápidos y fechas con límites UTC inclusivos", async () => {
    const { fetchMock } = renderReporte();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByRole("button", { name: "Últimos 7 días" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const hoy = new Date().toISOString().slice(0, 10);
    const inicio = new Date(`${hoy}T00:00:00.000Z`);
    inicio.setUTCDate(inicio.getUTCDate() - 6);
    expect(fetchMock).toHaveBeenLastCalledWith(`/api/reportes/ventas?desde=${encodeURIComponent(`${inicio.toISOString().slice(0, 10)}T00:00:00.000Z`)}&hasta=${encodeURIComponent(`${hoy}T23:59:59.999Z`)}`, expect.any(Object));
    fireEvent.change(screen.getByLabelText("Desde"), { target: { value: "2026-12-01" } });
    fireEvent.change(screen.getByLabelText("Hasta"), { target: { value: "2026-12-10" } });
    fireEvent.click(screen.getByRole("button", { name: "Filtrar" }));
    await waitFor(() => expect(fetchMock).toHaveBeenLastCalledWith("/api/reportes/ventas?desde=2026-12-01T00%3A00%3A00.000Z&hasta=2026-12-10T23%3A59%3A59.999Z", expect.any(Object)));
  });

  it("rechaza rangos inválidos sin consultar y comunica el estado vacío", async () => {
    const { fetchMock } = renderReporte({ totalRecaudado: 0, pedidosPorEstado: { recibido: 0, preparado: 0, entregado: 0, cancelado: 0 }, productos: [] });
    await screen.findByText("Todavía no hay productos vendidos en este período.");
    expect(screen.getByText("Aún no hay ventas en este período.")).toBeTruthy();
    expect(screen.getByText("Ticket promedio").parentElement?.textContent).toContain("0,00");
    fireEvent.change(screen.getByLabelText("Desde"), { target: { value: "2026-12-20" } });
    fireEvent.change(screen.getByLabelText("Hasta"), { target: { value: "2026-12-01" } });
    fireEvent.click(screen.getByRole("button", { name: "Filtrar" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
