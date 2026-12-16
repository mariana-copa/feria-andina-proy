import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { RootState } from "../store/store";
import type { Producto } from "../catalogo/types";

export type EstadoPedido = "recibido" | "preparado" | "entregado" | "cancelado";
export type EstadoEditablePedido = Exclude<EstadoPedido, "recibido">;

export interface DetallePedidoCooperativa {
  productoId: string;
  productoNombre?: string;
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

export interface ProductoVendido {
  productoId: string;
  nombre: string;
  cantidadVendida: number;
  subtotal: number;
}

export interface ReporteVentas {
  totalRecaudado: number;
  pedidosPorEstado: { recibido: number; preparado: number; entregado: number; cancelado: number };
  productos: ProductoVendido[];
}

export interface CooperativaState {
  pedidos: PedidoCooperativa[];
  estado: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  pedidoActualizandoId: string | null;
  productos: Producto[];
  estadoProductos: "idle" | "loading" | "succeeded" | "failed";
  errorProductos: string | null;
  paginaProductos: number;
  totalPaginasProductos: number;
  reporte: ReporteVentas | null;
  estadoReporte: "idle" | "loading" | "succeeded" | "failed";
  errorReporte: string | null;
}

interface ErrorApi { error?: string }

export interface DatosProducto {
  nombre: string;
  descripcion?: string | null;
  precio: number;
  stock: number;
  imagenUrl?: string | null;
}

export type CambiosProducto = Partial<DatosProducto> & { activo?: boolean };

export interface FiltrosReporteVentas { desde?: string; hasta?: string }

// Consulta el reporte de ventas de la cooperativa autenticada.
export const obtenerReporteVentas = createAsyncThunk<ReporteVentas, FiltrosReporteVentas | undefined, { state: RootState; rejectValue: string }>(
  "cooperativa/obtenerReporteVentas",
  async (filtros, { getState, rejectWithValue }) => {
    const token = getState().auth.token;
    if (!token) return rejectWithValue("Iniciá sesión como cooperativa para ver el reporte.");
    const parametros = new URLSearchParams();
    if (filtros?.desde) parametros.set("desde", filtros.desde);
    if (filtros?.hasta) parametros.set("hasta", filtros.hasta);
    const consulta = parametros.size ? `?${parametros.toString()}` : "";
    try {
      const respuesta = await fetch(`/api/reportes/ventas${consulta}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!respuesta.ok) return rejectWithValue("No se pudo cargar el reporte de ventas. Intentá de nuevo.");
      return (await respuesta.json()) as ReporteVentas;
    } catch {
      return rejectWithValue("No hay conexión para cargar el reporte. Revisá internet e intentá de nuevo.");
    }
  },
);

// Obtiene una página de productos de la cooperativa autenticada.
export const listarProductosCooperativa = createAsyncThunk<Producto[], number, { state: RootState; rejectValue: string }>(
  "cooperativa/listarProductos",
  async (pagina, { getState, rejectWithValue }) => {
    const { token, usuario } = getState().auth;
    if (!token || !usuario?.cooperativaId) return rejectWithValue("Iniciá sesión como cooperativa para ver tus productos.");
    try {
      const url = `/api/productos?cooperativaId=${encodeURIComponent(usuario.cooperativaId)}&pagina=${pagina}`;
      const respuesta = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (!respuesta.ok) return rejectWithValue("No se pudieron cargar tus productos. Intentá de nuevo.");
      return (await respuesta.json()) as Producto[];
    } catch {
      return rejectWithValue("No hay conexión para cargar tus productos. Revisá internet e intentá de nuevo.");
    }
  },
);

// Crea un producto con los datos ingresados por la cooperativa.
export const crearProducto = createAsyncThunk<Producto, DatosProducto, { state: RootState; rejectValue: string }>(
  "cooperativa/crearProducto",
  async (datos, { getState, rejectWithValue }) => {
    const token = getState().auth.token;
    if (!token) return rejectWithValue("Iniciá sesión como cooperativa para crear un producto.");
    try {
      const respuesta = await fetch("/api/productos", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(datos) });
      if (!respuesta.ok) return rejectWithValue("No se pudo crear el producto. Revisá los datos e intentá de nuevo.");
      return (await respuesta.json()) as Producto;
    } catch {
      return rejectWithValue("No hay conexión para crear el producto. Intentá de nuevo.");
    }
  },
);

// Envía únicamente los cambios del producto seleccionado.
export const editarProducto = createAsyncThunk<Producto, { id: string; cambios: CambiosProducto }, { state: RootState; rejectValue: string }>(
  "cooperativa/editarProducto",
  async ({ id, cambios }, { getState, rejectWithValue }) => {
    const token = getState().auth.token;
    if (!token) return rejectWithValue("Iniciá sesión como cooperativa para editar el producto.");
    try {
      const respuesta = await fetch(`/api/productos/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(cambios) });
      if (!respuesta.ok) return rejectWithValue("No se pudo actualizar el producto. Intentá de nuevo.");
      return (await respuesta.json()) as Producto;
    } catch {
      return rejectWithValue("No hay conexión para actualizar el producto. Intentá de nuevo.");
    }
  },
);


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
  productos: [], estadoProductos: "idle", errorProductos: null, paginaProductos: 1, totalPaginasProductos: 1,
  reporte: null, estadoReporte: "idle", errorReporte: null,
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
      })
      .addCase(listarProductosCooperativa.pending, (state) => { state.estadoProductos = "loading"; state.errorProductos = null; })
      .addCase(listarProductosCooperativa.fulfilled, (state, action) => { state.estadoProductos = "succeeded"; state.productos = action.payload; state.paginaProductos = 1; state.totalPaginasProductos = 1; })
      .addCase(listarProductosCooperativa.rejected, (state, action) => { state.estadoProductos = "failed"; state.errorProductos = action.payload ?? "No se pudieron cargar tus productos."; })
      .addCase(crearProducto.fulfilled, (state, action) => { state.productos.unshift(action.payload); state.estadoProductos = "succeeded"; })
      .addCase(editarProducto.fulfilled, (state, action) => { state.productos = state.productos.map((producto) => producto.id === action.payload.id ? action.payload : producto); });
    builder
      .addCase(obtenerReporteVentas.pending, (state) => { state.estadoReporte = "loading"; state.errorReporte = null; })
      .addCase(obtenerReporteVentas.fulfilled, (state, action) => { state.estadoReporte = "succeeded"; state.reporte = action.payload; })
      .addCase(obtenerReporteVentas.rejected, (state, action) => { state.estadoReporte = "failed"; state.errorReporte = action.payload ?? "No se pudo cargar el reporte de ventas."; });
  },
});

export default cooperativaSlice.reducer;
