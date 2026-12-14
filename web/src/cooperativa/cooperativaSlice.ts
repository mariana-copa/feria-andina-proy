import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { RootState } from "../store/store";

export type EstadoPedido = "recibido" | "preparado" | "entregado" | "cancelado";
export type EstadoEditablePedido = Exclude<EstadoPedido, "recibido">;

export interface DetallePedidoCooperativa {
  productoId: string;
  cantidad: number;
  precioUnitario: number;
}

export interface PedidoCooperativa {
  id: string;
  estado: EstadoPedido;
  total: number;
  creadoEn: string;
  detalles: DetallePedidoCooperativa[];
}

export interface CooperativaState {
  pedidos: PedidoCooperativa[];
  estado: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  pedidoActualizandoId: string | null;
}

interface ErrorApi { error?: string }

// Consulta los pedidos de la cooperativa autenticada, opcionalmente por estado.
export const cargarPedidosCooperativa = createAsyncThunk<
  PedidoCooperativa[],
  string | undefined,
  { state: RootState; rejectValue: string }
>("cooperativa/cargarPedidos", async (estado, { getState, rejectWithValue }) => {
  const token = getState().auth.token;
  if (!token) return rejectWithValue("Iniciá sesión como cooperativa para ver los pedidos.");
  const consulta = estado ? `?estado=${encodeURIComponent(estado)}` : "";
  try {
    const respuesta = await fetch(`/api/pedidos${consulta}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!respuesta.ok) return rejectWithValue("No se pudieron cargar los pedidos. Intentá de nuevo.");
    return (await respuesta.json()) as PedidoCooperativa[];
  } catch {
    return rejectWithValue("No hay conexión para cargar los pedidos. Revisá internet e intentá de nuevo.");
  }
});

// Cambia el estado de un pedido y devuelve el cambio confirmado por el servidor.
export const cambiarEstadoPedido = createAsyncThunk<
  { id: string; estado: EstadoEditablePedido },
  { id: string; estado: EstadoEditablePedido },
  { state: RootState; rejectValue: string }
>("cooperativa/cambiarEstadoPedido", async ({ id, estado }, { getState, rejectWithValue }) => {
  const token = getState().auth.token;
  if (!token) return rejectWithValue("Iniciá sesión como cooperativa para actualizar el pedido.");
  try {
    const respuesta = await fetch(`/api/pedidos/${encodeURIComponent(id)}/estado`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ estado }),
    });
    if (!respuesta.ok) {
      const cuerpo: unknown = await respuesta.json().catch(() => null);
      const mensaje = typeof cuerpo === "object" && cuerpo !== null && "error" in cuerpo &&
        typeof (cuerpo as ErrorApi).error === "string" ? (cuerpo as ErrorApi).error : null;
      return rejectWithValue(mensaje ?? "No se pudo actualizar el pedido. Intentá de nuevo.");
    }
    return { id, estado };
  } catch {
    return rejectWithValue("No hay conexión para actualizar el pedido. Intentá de nuevo.");
  }
});

const estadoInicial: CooperativaState = {
  pedidos: [], estado: "idle", error: null, pedidoActualizandoId: null,
};

// Gestiona la lista de pedidos y los cambios de estado de la cooperativa.
const cooperativaSlice = createSlice({
  name: "cooperativa",
  initialState: estadoInicial,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarPedidosCooperativa.pending, (state) => { state.estado = "loading"; state.error = null; })
      .addCase(cargarPedidosCooperativa.fulfilled, (state, action) => { state.estado = "succeeded"; state.pedidos = action.payload; })
      .addCase(cargarPedidosCooperativa.rejected, (state, action) => { state.estado = "failed"; state.error = action.payload ?? "No se pudieron cargar los pedidos."; })
      .addCase(cambiarEstadoPedido.pending, (state, action) => { state.pedidoActualizandoId = action.meta.arg.id; state.error = null; })
      .addCase(cambiarEstadoPedido.fulfilled, (state, action) => {
        state.pedidos = state.pedidos.map((pedido) => pedido.id === action.payload.id
          ? { ...pedido, estado: action.payload.estado } : pedido);
        state.pedidoActualizandoId = null;
      })
      .addCase(cambiarEstadoPedido.rejected, (state, action) => {
        state.pedidoActualizandoId = null;
        state.error = action.payload ?? "No se pudo actualizar el pedido.";
      });
  },
});

export default cooperativaSlice.reducer;
