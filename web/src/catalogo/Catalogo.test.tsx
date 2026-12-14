// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Catalogo } from "./Catalogo";
import { store } from "../store/store";
import { PRODUCTOS_SEMILLA } from "./productosSemilla";

describe("Catalogo", () => {
 afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
 it("muestra cooperativas y productos cuando carga", async () => { vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => PRODUCTOS_SEMILLA })); render(<Provider store={store}><Catalogo /></Provider>); expect(await screen.findByRole("heading", { name: "Papas andinas" })).toBeTruthy(); expect(screen.getAllByText("CAUQUEVA").length).toBeGreaterThan(0); });
 it("filtra por la cooperativa semillada", async () => { vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => PRODUCTOS_SEMILLA })); render(<Provider store={store}><Catalogo /></Provider>); await screen.findByRole("heading", { name: "Papas andinas" }); fireEvent.change(screen.getByLabelText("Cooperativa"), { target: { value: "550e8400-e29b-41d4-a716-446655440000" } }); expect(screen.getByRole("heading", { name: "Aguayo tejido en telar" })).toBeTruthy(); });
 it("informa que la cercanía requiere direcciones reales", () => { render(<Provider store={store}><Catalogo /></Provider>); expect(screen.getByText("La cercanía estará disponible cuando haya direcciones cargadas.")).toBeTruthy(); });
});
