import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { PRODUCTOS_SEMILLA } from "./productosSemilla";
import type { CatalogoState, Producto } from "./types";

// Consulta los productos disponibles para una cooperativa.
export const cargarProductos = createAsyncThunk<Producto[], string | undefined, { rejectValue: string }>(
  "catalogo/cargarProductos",
  async (cooperativaId, { rejectWithValue }) => {
    try {
      const url = cooperativaId === undefined
        ? "/api/productos"
        : `/api/productos?cooperativaId=${encodeURIComponent(cooperativaId)}`;
      const respuesta = await fetch(url);

      if (!respuesta.ok) {
        return rejectWithValue(`No se pudo cargar el catálogo (${respuesta.status}).`);
      }

      return (await respuesta.json()) as Producto[];
    } catch {
      const productosSemilla = cooperativaId === undefined
        ? PRODUCTOS_SEMILLA
        : PRODUCTOS_SEMILLA.filter((producto) => producto.cooperativaId === cooperativaId);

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
