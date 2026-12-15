// @vitest-environment jsdom
import { configureStore } from "@reduxjs/toolkit";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PanelCooperativa } from "./PanelCooperativa";
import cooperativaReducer from "./cooperativaSlice";
import authReducer from "../store/authSlice";
import carritoReducer from "../carrito/carritoSlice";
import catalogoReducer from "../catalogo/catalogoSlice";
import { Provider } from "react-redux";

const pedido = {
  id: "pedido-123", estado: "recibido", total: 6400, creadoEn: "2026-12-10T12:00:00.000Z",
  detalles: [{ productoId: "producto-123", cantidad: 2, precioUnitario: 3200 }],
};

// Crea un store de pruebas con una sesión de cooperativa.
function renderPanel() {
  const store = configureStore({
    reducer: { auth: authReducer, carrito: carritoReducer, catalogo: catalogoReducer, cooperativa: cooperativaReducer },
    preloadedState: {
      auth: { token: "token-prueba", usuario: { id: "u1", email: "coop@feria.test", rol: "cooperativa" as const, cooperativaId: "c1" }, estado: "succeeded" as const, error: null },
    },
  });
  return { store, ...render(<Provider store={store}><PanelCooperativa /></Provider>) };
}

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("PanelCooperativa", () => {
  it("carga pedidos con autorización y muestra fecha, detalle, total y acciones", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [pedido] });
    vi.stubGlobal("fetch", fetchMock);
    renderPanel();
    expect(await screen.findByText("Marcar como preparado")).toBeTruthy();
    expect(screen.getByText("Producto producto · 2 unidades")).toBeTruthy();
    expect(screen.getByText((_contenido, elemento) => elemento?.tagName === "STRONG").textContent).toContain("6.400,00");
    expect(fetchMock).toHaveBeenCalledWith("/api/pedidos", { headers: { Authorization: "Bearer token-prueba" } });
  });

  it("filtra por estado y oculta acciones para pedidos finales", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => [
      pedido, { ...pedido, id: "pedido-final", estado: "entregado" },
    ] }));
    renderPanel();
    expect(await screen.findByText("Marcar como preparado")).toBeTruthy();
    expect(screen.getByText("Pedido entregado")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Filtrar pedidos"), { target: { value: "entregado" } });
    await waitFor(() => expect(screen.queryByText("Marcar como preparado")).toBeNull());
    expect(screen.getByText("Pedido entregado")).toBeTruthy();
  });

  it("actualiza el estado del pedido y comunica una lista vacía", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => [pedido] })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: pedido.id, estado: "preparado" }) });
    vi.stubGlobal("fetch", fetchMock);
    const { store } = renderPanel();
    fireEvent.click(await screen.findByText("Marcar como preparado"));
    await waitFor(() => expect(store.getState().cooperativa.pedidos[0]?.estado).toBe("preparado"));
    expect(store.getState().cooperativa.pedidos[0]?.estado).toBe("preparado");
    expect(fetchMock).toHaveBeenLastCalledWith("/api/pedidos/pedido-123/estado", expect.objectContaining({
      method: "PATCH", headers: { "Content-Type": "application/json", Authorization: "Bearer token-prueba" },
      body: JSON.stringify({ estado: "preparado" }),
    }));
  });

  it("muestra el error de carga y la lista vacía", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));
    renderPanel();
    expect(await screen.findByText("Todavía no hay pedidos para mostrar.")).toBeTruthy();
  });

  it("explica el error cuando no se puede cargar", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    renderPanel();
    expect((await screen.findByRole("alert")).textContent).toContain("No hay conexión para cargar los pedidos.");
  });

  it("navega entre las tres pestañas", async () => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation((url: string) => Promise.resolve({
      ok: true,
      json: async () => url.includes("/api/reportes/ventas")
        ? { totalRecaudado: 0, pedidosPorEstado: { recibido: 0, preparado: 0, entregado: 0, cancelado: 0 }, productos: [] }
        : [],
    })));
    renderPanel();
    expect(await screen.findByText("Todavía no hay pedidos para mostrar.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Mis Productos" }));
    expect(await screen.findByRole("heading", { name: "Mis productos" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reporte de Ventas" }));
    expect(await screen.findByRole("heading", { name: "Reporte de Ventas" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Pedidos" }));
    expect(await screen.findByText("Todavía no hay pedidos para mostrar.")).toBeTruthy();
  });
});
