// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Catalogo } from "./Catalogo";
import { store } from "../store/store";
import { PRODUCTOS_SEMILLA } from "./productosSemilla";

describe("Catalogo", () => {
 afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
 it("carga las tres cooperativas y los doce productos al entrar", async () => { const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => PRODUCTOS_SEMILLA }); vi.stubGlobal("fetch", fetchMock); render(<Provider store={store}><Catalogo /></Provider>); expect(await screen.findByRole("heading", { name: "Papas andinas" })).toBeTruthy(); expect(fetchMock).toHaveBeenCalledWith("/api/productos"); expect(screen.getByRole("option", { name: "Cooperativa P.U.N.H.A." })).toBeTruthy(); expect(screen.getByRole("option", { name: "Cooperativa El Churqui" })).toBeTruthy(); expect(screen.getByRole("heading", { name: "Arrope de tuna" })).toBeTruthy(); });
 it("filtra por la cooperativa elegida", async () => { vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => PRODUCTOS_SEMILLA })); render(<Provider store={store}><Catalogo /></Provider>); await screen.findByRole("heading", { name: "Papas andinas" }); fireEvent.change(screen.getByLabelText("Cooperativa"), { target: { value: "550e8400-e29b-41d4-a716-446655440200" } }); expect(screen.getByRole("heading", { name: "Arrope de tuna" })).toBeTruthy(); expect(screen.queryByRole("heading", { name: "Papas andinas" })).toBeNull(); });
 it("indica qué cuenta habilita el orden por cercanía", () => { render(<Provider store={store}><Catalogo /></Provider>); expect(screen.getByText("Iniciá sesión con un comprador que tenga localidad para ordenar por cercanía.")).toBeTruthy(); });
});
