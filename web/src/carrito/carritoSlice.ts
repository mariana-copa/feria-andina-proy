import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store/store";
import type { Producto } from "../catalogo/types";
import { calcularTotal } from "./calcularTotal";

export interface LineaCarrito { producto: Producto; cantidad: number }
interface RespuestaPedido { id: string; estado: string; total: number; creadoEn: string }
export interface EstadoCarrito { lineas: LineaCarrito[]; mensajeProductoId: string | null; stockNoDisponibleProductoId: string | null; intentoStockNoDisponible: number; estadoPedido: "idle" | "loading" | "succeeded" | "stock" | "failed"; error: string | null; pedidoId: string | null }

// Envía al servidor los productos de una cooperativa para crear el pedido.
export const hacerPedido = createAsyncThunk<RespuestaPedido, void, { state: RootState; rejectValue: { tipo: "stock" | "failed"; mensaje: string } }>("carrito/hacerPedido", async (_, { getState, rejectWithValue }) => {
  const { lineas } = getState().carrito;
  const token = getState().auth.token;
  const cooperativaId = lineas[0]?.producto.cooperativaId;
  if (!token) return rejectWithValue({ tipo: "failed", mensaje: "Iniciá sesión como comprador para hacer el pedido." });
  if (!cooperativaId || lineas.some((linea) => linea.producto.cooperativaId !== cooperativaId)) return rejectWithValue({ tipo: "failed", mensaje: "Hacé un pedido por cooperativa. Separá los productos para continuar." });
  try {
    const respuesta = await fetch("/api/pedidos", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ cooperativaId, detalles: lineas.map(({ producto, cantidad }) => ({ productoId: producto.id, cantidad })) }) });
    const cuerpo: unknown = await respuesta.json().catch(() => null);
    if (!respuesta.ok) {
      const mensaje = typeof cuerpo === "object" && cuerpo !== null && "error" in cuerpo && typeof cuerpo.error === "string" ? cuerpo.error : "No se pudo crear el pedido. Revisá el carrito e intentá de nuevo.";
      return rejectWithValue({ tipo: respuesta.status === 409 || respuesta.status === 422 ? "stock" : "failed", mensaje: respuesta.status === 409 || respuesta.status === 422 ? "Sin stock para la cantidad pedida. Cambiá las cantidades e intentá de nuevo." : mensaje });
    }
    return cuerpo as RespuestaPedido;
  } catch { return rejectWithValue({ tipo: "failed", mensaje: "No hay conexión para enviar el pedido. Revisá internet e intentá de nuevo." }); }
});

const estadoInicial: EstadoCarrito = { lineas: [], mensajeProductoId: null, stockNoDisponibleProductoId: null, intentoStockNoDisponible: 0, estadoPedido: "idle", error: null, pedidoId: null };

// Administra cantidades y estados visibles del carrito.
const carritoSlice = createSlice({ name: "carrito", initialState: estadoInicial, reducers: {
  agregarProducto(state, action: PayloadAction<Producto>) { const existente = state.lineas.find((linea) => linea.producto.id === action.payload.id); if (action.payload.stock <= 0) { state.stockNoDisponibleProductoId = action.payload.id; state.intentoStockNoDisponible += 1; return; } if (existente) { existente.producto = action.payload; existente.cantidad = Math.min(existente.cantidad, action.payload.stock); if (existente.cantidad >= action.payload.stock) { state.stockNoDisponibleProductoId = action.payload.id; state.intentoStockNoDisponible += 1; return; } existente.cantidad += 1; } else state.lineas.push({ producto: action.payload, cantidad: 1 }); state.stockNoDisponibleProductoId = null; state.mensajeProductoId = action.payload.id; state.error = null; state.estadoPedido = "idle"; },
  cambiarCantidad(state, action: PayloadAction<{ productoId: string; cantidad: number }>) { const linea = state.lineas.find((item) => item.producto.id === action.payload.productoId); if (!linea) return; if (action.payload.cantidad < 1) state.lineas = state.lineas.filter((item) => item.producto.id !== action.payload.productoId); else linea.cantidad = Math.min(action.payload.cantidad, linea.producto.stock); state.estadoPedido = "idle"; },
  quitarProducto(state, action: PayloadAction<string>) { state.lineas = state.lineas.filter((linea) => linea.producto.id !== action.payload); },
}, extraReducers: (builder) => builder.addCase(hacerPedido.pending, (state) => { state.estadoPedido = "loading"; state.error = null; }).addCase(hacerPedido.fulfilled, (state, action) => { state.estadoPedido = "succeeded"; state.pedidoId = action.payload.id; state.lineas = []; }).addCase(hacerPedido.rejected, (state, action) => { state.estadoPedido = action.payload?.tipo ?? "failed"; state.error = action.payload?.mensaje ?? "No se pudo crear el pedido. Intentá de nuevo."; }) });

export const { agregarProducto, cambiarCantidad, quitarProducto } = carritoSlice.actions;
export const seleccionarTotalCarrito = (state: RootState) => calcularTotal(state.carrito.lineas.map(({ producto, cantidad }) => ({ precio: producto.precio, cantidad })));
export default carritoSlice.reducer;
