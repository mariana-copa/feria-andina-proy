// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TarjetaProducto } from "./TarjetaProducto";
import type { Producto } from "./types";

const productoBase: Producto = {
  id: "producto-1",
  cooperativaId: "cooperativa-1",
  nombre: "Miel de monte",
  descripcion: null,
  precio: 1250,
  stock: 8,
};

describe("TarjetaProducto", () => {
  afterEach(() => cleanup());

  it("muestra el nombre como encabezado", () => {
    render(<TarjetaProducto producto={productoBase} />);

    expect(screen.getByRole("heading", { name: "Miel de monte" })).toBeTruthy();
  });

  it("muestra el precio en pesos cuando hay stock", () => {
    render(<TarjetaProducto producto={productoBase} />);

    expect(screen.getByText("$1.250,00")).toBeTruthy();
  });

  it("muestra Sin stock y oculta el precio cuando el stock es cero", () => {
    render(<TarjetaProducto producto={{ ...productoBase, stock: 0 }} />);

    expect(screen.getByText("Sin stock")).toBeTruthy();
    expect(screen.queryByText("$1.250,00")).toBeNull();
  });
  
  it("muestra el precio y la disponibilidad cuando queda exactamente 1 unidad en stock", () => {
    render(<TarjetaProducto producto={{ ...productoBase, stock: 1 }} />);

    expect(screen.getByText("$1.250,00")).toBeTruthy();
    expect(screen.queryByText("Sin stock")).toBeNull();
  });

  it("muestra Sin stock y oculta el precio si llega un stock negativo", () => {
    render(<TarjetaProducto producto={{ ...productoBase, stock: -1 }} />);

    expect(screen.getByText("Sin stock")).toBeTruthy();
    expect(screen.queryByText("$1.250,00")).toBeNull();
  });
});
