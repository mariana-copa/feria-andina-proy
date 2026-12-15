// @vitest-environment jsdom
import { configureStore } from "@reduxjs/toolkit";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import authReducer from "../store/authSlice";
import cooperativaReducer from "./cooperativaSlice";
import type { CooperativaState } from "./cooperativaSlice";
import { GestionProductos } from "./GestionProductos";

const producto = { id: "prod-1", cooperativaId: "coop-1", nombre: "Papas andinas", descripcion: "De la Quebrada", precio: 3200, stock: 12, imagenUrl: "/imagenes/papa-collareja.jpeg" };
const respuestaLista = [producto];

// Monta gestión de productos con una sesión de cooperativa.
function renderGestion() {
  const estadoCooperativa: CooperativaState = {
    pedidos: [], estado: "idle", error: null, pedidoActualizandoId: null,
    productos: [], estadoProductos: "idle", errorProductos: null, paginaProductos: 1, totalPaginasProductos: 1,
    reporte: null, estadoReporte: "idle", errorReporte: null,
  };
  const store = configureStore({ reducer: { auth: authReducer, cooperativa: cooperativaReducer }, preloadedState: {
    auth: { token: "token-prueba", usuario: { id: "u1", email: "coop@feria.test", rol: "cooperativa" as const, cooperativaId: "coop-1" }, estado: "succeeded" as const, error: null },
    cooperativa: estadoCooperativa,
  } });
  return { store, ...render(<Provider store={store}><GestionProductos /></Provider>) };
}

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("GestionProductos", () => {
  it("muestra imagen, datos y el estado pensado cuando no hay imagen", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ([producto, { ...producto, id: "prod-2", nombre: "Quinua", imagenUrl: null }]) }));
    renderGestion();
    const foto = await screen.findByRole("img", { name: "Papas andinas" });
    expect(foto.getAttribute("src")).toBe("/imagenes/papa-collareja.jpeg");
    expect(screen.getByText("Papas andinas")).toBeTruthy();
    expect(screen.getAllByText("De la Quebrada")).toHaveLength(2);
    expect(screen.getAllByText((_contenido, elemento) => elemento?.textContent?.replace(/\u00a0/g, " ") === "$ 3.200")).toHaveLength(2);
    expect(screen.getByRole("img", { name: "Sin foto de Quinua" })).toBeTruthy();
  });

  it("valida los datos antes de enviar", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ([]) });
    vi.stubGlobal("fetch", fetchMock);
    renderGestion();
    fireEvent.click(screen.getByRole("button", { name: "+ Nuevo producto" }));
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Producto nuevo" } });
    fireEvent.change(screen.getByLabelText("Precio"), { target: { value: "0" } });
    fireEvent.change(screen.getByLabelText("Stock"), { target: { value: "2.5" } });
    fireEvent.click(screen.getByRole("button", { name: "Crear producto" }));
    expect(await screen.findByText("El precio debe ser mayor que cero.")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Precio"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Crear producto" }));
    expect(await screen.findByText("El stock debe ser un número entero igual o mayor que cero.")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("crea un producto con POST y sus datos", async () => {
    const creado = { ...producto, id: "prod-nuevo", nombre: "Quinua nueva" };
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ([]) })
      .mockResolvedValueOnce({ ok: true, json: async () => creado });
    vi.stubGlobal("fetch", fetchMock);
    renderGestion();
    fireEvent.click(screen.getByRole("button", { name: "+ Nuevo producto" }));
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Quinua nueva" } });
    fireEvent.change(screen.getByLabelText("Precio"), { target: { value: "4500" } });
    fireEvent.change(screen.getByLabelText("Stock"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Crear producto" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock).toHaveBeenLastCalledWith("/api/productos", expect.objectContaining({ method: "POST", body: JSON.stringify({ nombre: "Quinua nueva", descripcion: null, precio: 4500, stock: 4, imagenUrl: null }) }));
  });

  it("edita solo los campos cambiados, incluyendo imagenUrl", async () => {
    const actualizado = { ...producto, imagenUrl: "/imagenes/papa-nueva.jpeg" };
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => respuestaLista })
      .mockResolvedValueOnce({ ok: true, json: async () => actualizado });
    vi.stubGlobal("fetch", fetchMock);
    renderGestion();
    fireEvent.click(await screen.findByRole("button", { name: "Editar" }));
    fireEvent.change(screen.getByLabelText("Dirección de la imagen"), { target: { value: "/imagenes/papa-nueva.jpeg" } });
    fireEvent.change(screen.getByLabelText("Precio"), { target: { value: "3500" } });
    expect(screen.getByRole("img", { name: "Vista previa: Papas andinas" }).getAttribute("src")).toBe("/imagenes/papa-nueva.jpeg");
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock).toHaveBeenLastCalledWith("/api/productos/prod-1", expect.objectContaining({ method: "PATCH", body: JSON.stringify({ precio: 3500, imagenUrl: "/imagenes/papa-nueva.jpeg" }) }));
  });

  it("avisa si se intenta guardar una edición sin cambios", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => respuestaLista });
    vi.stubGlobal("fetch", fetchMock);
    renderGestion();
    fireEvent.click(await screen.findByRole("button", { name: "Editar" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    expect((await screen.findByRole("status")).textContent).toContain("No hiciste cambios en este producto.");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("solicita confirmación antes de dar de baja", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => respuestaLista });
    vi.stubGlobal("fetch", fetchMock);
    const confirmacion = vi.spyOn(window, "confirm").mockReturnValue(false);
    renderGestion();
    fireEvent.click(await screen.findByRole("button", { name: "Dar de baja" }));
    expect(confirmacion).toHaveBeenCalledWith('¿Querés dar de baja “Papas andinas”?');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    confirmacion.mockReturnValue(true);
    fireEvent.click(screen.getByRole("button", { name: "Dar de baja" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock).toHaveBeenLastCalledWith("/api/productos/prod-1", expect.objectContaining({ method: "PATCH", body: JSON.stringify({ activo: false }) }));
  });
});
