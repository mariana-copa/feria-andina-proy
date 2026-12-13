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
 it("filtra por cooperativa con el nombre real", async () => { vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => PRODUCTOS_SEMILLA })); render(<Provider store={store}><Catalogo /></Provider>); await screen.findByRole("heading", { name: "Papas andinas" }); fireEvent.change(screen.getByLabelText("Cooperativa"), { target: { value: "coop-2" } }); expect(screen.queryByRole("heading", { name: "Papas andinas" })).toBeNull(); expect(screen.getByRole("heading", { name: "Aguayo tejido en telar" })).toBeTruthy(); });
 it("informa que la cercanía requiere direcciones reales", () => { render(<Provider store={store}><Catalogo /></Provider>); expect(screen.getByText("La cercanía estará disponible cuando haya direcciones cargadas.")).toBeTruthy(); });
});
