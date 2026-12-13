import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { CatalogoState, Producto } from "./types";

// Consulta los productos disponibles para una cooperativa.
export const cargarProductos = createAsyncThunk<Producto[], string, { rejectValue: string }>(
  "catalogo/cargarProductos",
  async (cooperativaId, { rejectWithValue }) => {
    try {
      const respuesta = await fetch(
        `/api/productos?cooperativaId=${encodeURIComponent(cooperativaId)}`,
      );

      if (!respuesta.ok) {
        return rejectWithValue(`No se pudo cargar el catálogo (${respuesta.status}).`);
      }

      return (await respuesta.json()) as Producto[];
    } catch {
      return rejectWithValue("No se pudo conectar con el servidor.");
    }
  },
);

const estadoInicial: CatalogoState = {
  productos: [],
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
