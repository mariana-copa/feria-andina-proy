// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it } from "vitest";
import { TarjetaProducto } from "./TarjetaProducto";
import type { Producto } from "./types";
import { store } from "../store/store";

const productoBase: Producto = { id: "550e8400-e29b-41d4-a716-446655440010", cooperativaId: "550e8400-e29b-41d4-a716-446655440000", nombre: "Papas andinas", descripcion: null, precio: 1250, stock: 8, imagenUrl: "/imagenes/papa-collareja.jpeg" };
function renderTarjeta(producto: Producto) { return render(<Provider store={store}><TarjetaProducto producto={producto} /></Provider>); }

describe("TarjetaProducto", () => {
  afterEach(() => cleanup());
  it("muestra foto, metadatos, precio y acción", () => { renderTarjeta({ ...productoBase, descripcion: "Papa cultivada en la Quebrada." }); expect(screen.getByRole("img", { name: "Papas andinas" })).toBeTruthy(); expect(screen.getByText("CAUQUEVA · Maimará")).toBeTruthy(); expect(screen.getByText("Papa cultivada en la Quebrada.")).toHaveAttribute("title", "Papa cultivada en la Quebrada."); expect(screen.getByText("$ 1.250")).toBeTruthy(); expect(screen.getByRole("button", { name: "Agregar al carrito" })).toBeTruthy(); });
  it("diseña el estado sin foto", () => { renderTarjeta({ ...productoBase, imagenUrl: null }); expect(screen.getByRole("img", { name: "Sin foto de Papas andinas" })).toBeTruthy(); });
  it("muestra Sin stock y desactiva el botón", () => { renderTarjeta({ ...productoBase, stock: 0 }); expect(screen.getByRole("button", { name: "Sin stock" })).toHaveProperty("disabled", true); });
  it("confirma que el producto fue agregado", () => { renderTarjeta(productoBase); fireEvent.click(screen.getByRole("button", { name: "Agregar al carrito" })); expect(screen.getByRole("button", { name: "Agregado al carrito" })).toBeTruthy(); });
});
