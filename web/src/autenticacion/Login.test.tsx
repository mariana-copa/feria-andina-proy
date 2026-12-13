// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import Login from "./Login";
import authReducer from "../store/authSlice";
import catalogoReducer from "../catalogo/catalogoSlice";

function renderLogin() {
  const store = configureStore({
    reducer: { auth: authReducer, catalogo: catalogoReducer },
  });
  return render(<Provider store={store}><Login /></Provider>);
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Login", () => {
  it("muestra un formulario con campos accesibles", () => {
    renderLogin();
    expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeTruthy();
    expect(screen.getByLabelText("Correo electrónico")).toBeTruthy();
    expect(screen.getByLabelText("Contraseña")).toBeTruthy();
  });

  it("valida que los campos no estén vacíos", () => {
    renderLogin();
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(screen.getByRole("alert").textContent).toContain("Ingresá tu correo y contraseña para continuar.");
  });

  it("inicia sesión y muestra el usuario autenticado", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        token: "token-prueba",
        usuario: {
          id: "usuario-1",
          email: "comprador@feria.test",
          rol: "comprador",
          cooperativaId: null,
        },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    renderLogin();

    fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "comprador@feria.test" } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "compra123" } });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    await screen.findByText("comprador@feria.test");
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/login", expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ email: "comprador@feria.test", password: "compra123" }),
    }));
    expect(screen.getByText("Rol: comprador")).toBeTruthy();
  });

  it("muestra el mensaje del servidor ante un error 401", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: "Credenciales inválidas" }),
    }));
    renderLogin();

    fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "alguien@feria.test" } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "incorrecta" } });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    expect((await screen.findByRole("alert")).textContent).toBe("Credenciales inválidas");
  });

  it("cierra la sesión", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        token: "token-prueba",
        usuario: { id: "usuario-1", email: "comprador@feria.test", rol: "comprador", cooperativaId: null },
      }),
    }));
    renderLogin();
    fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "comprador@feria.test" } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "compra123" } });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    await screen.findByRole("button", { name: "Cerrar sesión" });
    fireEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));

    await waitFor(() => expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeTruthy());
  });
});
