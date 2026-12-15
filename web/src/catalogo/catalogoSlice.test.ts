import { configureStore } from "@reduxjs/toolkit";
import { afterEach, describe, expect, it, vi } from "vitest";
import catalogoReducer, { cargarProductos } from "./catalogoSlice";
import { PRODUCTOS_SEMILLA } from "./productosSemilla";

// Crea un store mínimo para verificar los estados del catálogo.
function crearStore() {
  return configureStore({ reducer: { catalogo: catalogoReducer } });
}

describe("catalogoSlice", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("inicia con los productos semilla", () => {
    expect(crearStore().getState().catalogo.productos).toEqual(PRODUCTOS_SEMILLA);
  });

  it("carga los productos de la respuesta del servidor", async () => {
    const productos = [PRODUCTOS_SEMILLA[0]];
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => productos }));
    const store = crearStore();

    await store.dispatch(cargarProductos("550e8400-e29b-41d4-a716-446655440000"));

    expect(store.getState().catalogo).toMatchObject({ productos, estado: "succeeded", error: null });
  });

  it("consulta todas las cooperativas cuando no recibe filtro", async () => {
    const productos = PRODUCTOS_SEMILLA;
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => productos });
    vi.stubGlobal("fetch", fetchMock);
    const store = crearStore();

    await store.dispatch(cargarProductos(undefined));

    expect(fetchMock).toHaveBeenCalledWith("/api/productos");
    expect(store.getState().catalogo.productos).toHaveLength(12);
  });

  it("usa todos los productos semilla si no hay conexión ni filtro", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("sin conexión")));
    const store = crearStore();

    await store.dispatch(cargarProductos(undefined));

    expect(store.getState().catalogo).toMatchObject({ productos: PRODUCTOS_SEMILLA, estado: "succeeded", error: null });
  });

  it("usa la semilla de esa cooperativa si no hay conexión", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("sin conexión")));
    const store = crearStore();

    await store.dispatch(cargarProductos("550e8400-e29b-41d4-a716-446655440000"));

    expect(store.getState().catalogo).toMatchObject({
      productos: PRODUCTOS_SEMILLA.filter((producto) => producto.cooperativaId === "550e8400-e29b-41d4-a716-446655440000"),
      estado: "succeeded",
      error: null,
    });
  });

  it("mantiene el estado fallido ante una respuesta HTTP no exitosa", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    const store = crearStore();

    await store.dispatch(cargarProductos("550e8400-e29b-41d4-a716-446655440000"));

    expect(store.getState().catalogo.estado).toBe("failed");
    expect(store.getState().catalogo.error).toBe("No se pudo cargar el catálogo (500).");
  });
});
