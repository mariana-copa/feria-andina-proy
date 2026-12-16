// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import App from "./App";
import authReducer from "./store/authSlice";
import carritoReducer, { agregarProducto } from "./carrito/carritoSlice";
import catalogoReducer from "./catalogo/catalogoSlice";
import cooperativaReducer from "./cooperativa/cooperativaSlice";
import { PRODUCTOS_SEMILLA } from "./catalogo/productosSemilla";

function prepararDialogo() {
  vi.spyOn(HTMLDialogElement.prototype, "showModal").mockImplementation(function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  });
  vi.spyOn(HTMLDialogElement.prototype, "close").mockImplementation(function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  });
}

function renderApp() {
  const store = configureStore({ reducer: { auth: authReducer, carrito: carritoReducer, catalogo: catalogoReducer, cooperativa: cooperativaReducer } });
  return { store, ...render(<Provider store={store}><App /></Provider>) };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("App", () => {
  it("abre y cierra el formulario en un diálogo nativo", () => {
    prepararDialogo();
    renderApp();
    fireEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));
    expect(screen.getByRole("dialog").hasAttribute("open")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(screen.getByRole("dialog").hasAttribute("open")).toBe(false);
  });

  it("muestra el saludo y contador, abre el carrito y permite cerrar sesión", async () => {
    prepararDialogo();
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ token: "token", usuario: { id: "u1", email: "ana@feria.test", nombre: "Ana", rol: "comprador", cooperativaId: null } }) });
    vi.stubGlobal("fetch", fetchMock);
    const { store } = renderApp();
    store.dispatch(agregarProducto(PRODUCTOS_SEMILLA[0]!));

    fireEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));
    fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "ana@feria.test" } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "clave" } });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(await screen.findByText("Hola, Ana")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Carrito \(1\)/ })).toBeTruthy();
    expect(screen.getByRole("dialog").hasAttribute("open")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: /Carrito \(1\)/ }));
    expect(screen.getByRole("heading", { name: "Tu carrito" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar", exact: true }));
    expect(screen.queryByRole("heading", { name: "Tu carrito" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Carrito \(1\)/ }));
    expect(screen.getByRole("heading", { name: "Tu carrito" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Iniciar sesión" })).toBeTruthy());
  });
});
