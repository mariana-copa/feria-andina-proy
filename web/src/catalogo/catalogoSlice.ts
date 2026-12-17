import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { PRODUCTOS_SEMILLA } from "./productosSemilla";
import type { CatalogoState, Producto } from "./types";

export interface FiltroProductos {
  cooperativaId?: string;
  pagina?: number;
}

// Consulta los productos disponibles para una cooperativa.
export const cargarProductos = createAsyncThunk<Producto[], FiltroProductos | undefined, { rejectValue: string }>(
  "catalogo/cargarProductos",
  async (filtros, { rejectWithValue }) => {
    try {
      const parametros = new URLSearchParams();
      if (filtros?.pagina !== undefined) parametros.set("pagina", String(filtros.pagina));
      if (filtros?.cooperativaId !== undefined) parametros.set("cooperativaId", filtros.cooperativaId);
      const query = parametros.toString();
      const url = query ? `/api/productos?${query}` : "/api/productos";
      const respuesta = await fetch(url);

      if (!respuesta.ok) {
        return rejectWithValue(`No se pudo cargar el catálogo (${respuesta.status}).`);
      }

      return (await respuesta.json()) as Producto[];
    } catch {
      const productosSemilla = filtros?.cooperativaId === undefined
        ? PRODUCTOS_SEMILLA
        : PRODUCTOS_SEMILLA.filter((producto) => producto.cooperativaId === filtros.cooperativaId);

      if (productosSemilla.length > 0) {
        return productosSemilla;
      }

      return rejectWithValue("No se pudo conectar con el servidor.");
    }
  },
);

const estadoInicial: CatalogoState = {
  productos: PRODUCTOS_SEMILLA,
  estado: "idle",
  error: null,
};

// Actualiza productos y estado ante cada resultado de la consulta.
const catalogoSlice = createSlice({
  name: "catalogo",
  initialState: estadoInicial,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarProductos.pending, (state) => {
        state.estado = "loading";
        state.error = null;
      })
      .addCase(cargarProductos.fulfilled, (state, action) => {
        state.estado = "succeeded";
        state.productos = action.payload;
        state.error = null;
      })
      .addCase(cargarProductos.rejected, (state, action) => {
        state.estado = "failed";
        state.error = action.payload ?? action.error.message ?? "Ocurrió un error inesperado.";
      });
  },
});

export default catalogoSlice.reducer;
