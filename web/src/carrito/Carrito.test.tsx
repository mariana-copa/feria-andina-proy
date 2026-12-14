// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import carritoReducer, { agregarProducto } from "./carritoSlice";
import authReducer, { iniciarSesion } from "../store/authSlice";
import { Carrito } from "./Carrito";
import { PRODUCTOS_SEMILLA } from "../catalogo/productosSemilla";

function crearStore(autenticado = false) { const store = configureStore({ reducer: { carrito: carritoReducer, auth: authReducer } }); if (autenticado) store.dispatch(iniciarSesion.fulfilled({ token: "token-prueba", usuario: { id: "comprador", email: "a@b.test", rol: "comprador", cooperativaId: null } }, "solicitud", { email: "a@b.test", password: "clave" })); return store; }
function renderCarrito(store: ReturnType<typeof crearStore>) { return render(<Provider store={store}><Carrito /></Provider>); }

describe("Carrito", () => {
 afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
 it("invita a recorrer el catálogo cuando está vacío", () => { renderCarrito(crearStore()); expect(screen.getByText("Todavía no agregaste productos. Ver catálogo.")).toBeTruthy(); });
 it("muestra producto, cooperativa, total y exige sesión", () => { const store = crearStore(); store.dispatch(agregarProducto(PRODUCTOS_SEMILLA[0]!)); renderCarrito(store); expect(screen.getByText("Papas andinas")).toBeTruthy(); expect(screen.getByText("CAUQUEVA")).toBeTruthy(); expect(screen.getByText("$ 3.200")).toBeTruthy(); expect(screen.getByText("Iniciá sesión como comprador para hacer el pedido.")).toBeTruthy(); });
 it("crea pedido con autenticación y confirma el resultado", async () => { const store = crearStore(true); store.dispatch(agregarProducto(PRODUCTOS_SEMILLA[0]!)); vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: "pedido-1", estado: "recibido", total: 3200, creadoEn: "hoy" }) })); renderCarrito(store); fireEvent.click(screen.getByRole("button", { name: "Hacer pedido" })); expect((await screen.findByRole("status")).textContent).toContain("Pedido creado"); expect(fetch).toHaveBeenCalledWith("/api/pedidos", expect.objectContaining({ method: "POST" })); });
 it("explica el faltante de stock y conserva el carrito", async () => { const store = crearStore(true); store.dispatch(agregarProducto(PRODUCTOS_SEMILLA[0]!)); vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 422, json: async () => ({ error: "Stock insuficiente" }) })); renderCarrito(store); fireEvent.click(screen.getByRole("button", { name: "Hacer pedido" })); expect((await screen.findByRole("alert")).textContent).toContain("Sin stock"); expect(screen.getByText("Papas andinas")).toBeTruthy(); });
});
