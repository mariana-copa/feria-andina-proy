export type EstadoPedido = 'recibido' | 'preparado' | 'entregado' | 'cancelado';
export interface ProductoMemoria { id: string; cooperativaId: string; nombre: string; descripcion: string | null; precio: number; stock: number; imagenUrl: string | null; activo: boolean }
interface DetallePedido { productoId: string; cantidad: number; precioUnitario: number }
interface Pedido { id: string; compradorId: string; cooperativaId: string; estado: EstadoPedido; total: number; creadoEn: string; actualizadoEn: string; detalles: DetallePedido[] }
export class ErrorPedido extends Error { constructor(public readonly codigo: number, mensaje: string) { super(mensaje); } }
type FiltroEstadoPedido = EstadoPedido | undefined;
export interface ReporteVentas { totalRecaudado: number; pedidosPorEstado: Record<EstadoPedido, number>; productos: Array<{ productoId: string; nombre: string; cantidadVendida: number; subtotal: number }> }

const cooperativaInicial = '550e8400-e29b-41d4-a716-446655440000';
let cooperativas = new Set<string>([cooperativaInicial]);
let productos: ProductoMemoria[] = [];
let pedidos: Pedido[] = [];
let secuencia = 1;

// Carga los productos y pedidos de ejemplo para el arranque del servidor.
export function cargarPedidosSemilla(): void {
  const creadoEn = new Date().toISOString();
  productos = [
    { id: '550e8400-e29b-41d4-a716-446655440010', cooperativaId: cooperativaInicial, nombre: 'Papas andinas', descripcion: null, precio: 3200, stock: 12, imagenUrl: null, activo: true },
    { id: '550e8400-e29b-41d4-a716-446655440011', cooperativaId: cooperativaInicial, nombre: 'Quinua de la Quebrada', descripcion: null, precio: 4500, stock: 3, imagenUrl: null, activo: true },
    { id: '550e8400-e29b-41d4-a716-446655440012', cooperativaId: cooperativaInicial, nombre: 'Maíz andino', descripcion: null, precio: 2800, stock: 8, imagenUrl: null, activo: true },
    { id: '550e8400-e29b-41d4-a716-446655440013', cooperativaId: cooperativaInicial, nombre: 'Aguayo tejido en telar', descripcion: null, precio: 28000, stock: 4, imagenUrl: null, activo: true },
    { id: '550e8400-e29b-41d4-a716-446655440014', cooperativaId: cooperativaInicial, nombre: 'Chal de lana de llama', descripcion: null, precio: 19500, stock: 2, imagenUrl: null, activo: true },
    { id: '550e8400-e29b-41d4-a716-446655440015', cooperativaId: cooperativaInicial, nombre: 'Pieza textil artesanal', descripcion: null, precio: 12500, stock: 5, imagenUrl: null, activo: true },
  ];
  const compradorId = '550e8400-e29b-41d4-a716-446655440001';
  const cooperativaId = cooperativaInicial;
  const ejemplos: Array<{ id: string; estado: EstadoPedido; productoId: string; cantidad: number; precioUnitario: number }> = [
    { id: '00000000-0000-4000-8000-000000000101', estado: 'recibido', productoId: '550e8400-e29b-41d4-a716-446655440010', cantidad: 1, precioUnitario: 3200 },
    { id: '00000000-0000-4000-8000-000000000102', estado: 'preparado', productoId: '550e8400-e29b-41d4-a716-446655440014', cantidad: 1, precioUnitario: 19500 },
    { id: '00000000-0000-4000-8000-000000000103', estado: 'entregado', productoId: '550e8400-e29b-41d4-a716-446655440015', cantidad: 1, precioUnitario: 12500 },
  ];
  pedidos = ejemplos.map(({ id, estado, productoId, cantidad, precioUnitario }) => ({
    id, compradorId, cooperativaId, estado, total: cantidad * precioUnitario, creadoEn, actualizadoEn: creadoEn,
    detalles: [{ productoId, cantidad, precioUnitario }],
  }));
  secuencia = 1;
}

// Restablece el estado del módulo para aislar pruebas.
export function reiniciarPedidos(): void { cooperativas = new Set([cooperativaInicial]); productos = []; pedidos = []; secuencia = 1; }
// Permite preparar productos de memoria en pruebas y escenarios locales.
export function configurarProductosPedidos(elementos: Array<Omit<ProductoMemoria, 'descripcion' | 'imagenUrl'> & Partial<Pick<ProductoMemoria, 'descripcion' | 'imagenUrl'>>>): void { productos = elementos.map((elemento) => ({ descripcion: null, imagenUrl: null, ...elemento })); }

// Devuelve productos de catálogo para compartir la misma fuente con el ABM.
export function obtenerProductosMemoria(cooperativaId?: string, incluirInactivos = false): ProductoMemoria[] {
  return productos.filter((producto) => (cooperativaId === undefined || producto.cooperativaId === cooperativaId) && (incluirInactivos || producto.activo)).map((producto) => ({ ...producto }));
}

// Agrega un producto nuevo a la colección consumida también por pedidos.
export function agregarProductoMemoria(producto: ProductoMemoria): ProductoMemoria { productos.push(producto); return { ...producto }; }

// Actualiza campos permitidos de un producto existente en la colección compartida.
export function actualizarProductoMemoria(id: string, cambios: Partial<Omit<ProductoMemoria, 'id' | 'cooperativaId'>>): ProductoMemoria | undefined {
  const producto = productos.find((elemento) => elemento.id === id);
  if (producto === undefined) return undefined;
  Object.assign(producto, cambios);
  return { ...producto };
}

// Crea el pedido y descuenta stock solo cuando todos los ítems son válidos.
export function crearPedido(compradorId: string, cooperativaId: string, detalles: Array<{ productoId: string; cantidad: number }>): Pedido {
  if (!cooperativas.has(cooperativaId)) throw new ErrorPedido(404, 'La cooperativa no existe');
  const seleccionados = detalles.map((detalle) => {
    const producto = productos.find((elemento) => elemento.id === detalle.productoId);
    if (producto === undefined) throw new ErrorPedido(404, `El producto ${detalle.productoId} no existe`);
    if (!producto.activo || producto.cooperativaId !== cooperativaId) throw new ErrorPedido(422, 'El producto está inactivo o pertenece a otra cooperativa');
    if (producto.stock < detalle.cantidad) throw new ErrorPedido(409, `Stock insuficiente para producto ${producto.nombre}. Disponible: ${producto.stock}, solicitado: ${detalle.cantidad}`);
    return { producto, cantidad: detalle.cantidad };
  });
  const lineas = seleccionados.map(({ producto, cantidad }) => ({ productoId: producto.id, cantidad, precioUnitario: producto.precio }));
  const ahora = new Date().toISOString();
  const pedido: Pedido = { id: `00000000-0000-4000-8000-${String(secuencia++).padStart(12, '0')}`, compradorId, cooperativaId, estado: 'recibido', total: lineas.reduce((total, linea) => total + linea.precioUnitario * linea.cantidad, 0), creadoEn: ahora, actualizadoEn: ahora, detalles: lineas };
  seleccionados.forEach(({ producto, cantidad }) => { producto.stock -= cantidad; });
  pedidos.push(pedido);
  return { ...pedido, detalles: [...pedido.detalles] };
}

function buscarPedido(id: string): Pedido {
  const pedido = pedidos.find((elemento) => elemento.id === id);
  if (pedido === undefined) throw new ErrorPedido(404, 'El pedido no existe');
  return pedido;
}

// Obtiene un pedido y verifica el acceso del comprador o de la cooperativa destinataria.
export function obtenerPedido(id: string, usuarioId: string, cooperativaId: string | null): Pedido {
  const pedido = buscarPedido(id);
  if (pedido.compradorId !== usuarioId && pedido.cooperativaId !== cooperativaId) throw new ErrorPedido(403, 'No tiene permisos para acceder a este recurso');
  return { ...pedido, detalles: [...pedido.detalles] };
}

// Lista los pedidos visibles para la identidad autenticada, del más reciente al más antiguo.
export function listarPedidos(rol: 'comprador' | 'cooperativa', usuarioId: string, cooperativaId: string | null, estado?: FiltroEstadoPedido): Pedido[] {
  return pedidos
    .filter((pedido) => (rol === 'cooperativa' ? pedido.cooperativaId === cooperativaId : pedido.compradorId === usuarioId))
    .filter((pedido) => estado === undefined || pedido.estado === estado)
    .sort((primero, segundo) => segundo.creadoEn.localeCompare(primero.creadoEn))
    .map((pedido) => ({ ...pedido, detalles: [...pedido.detalles] }));
}

// Calcula las ventas históricas y cantidades por producto de una cooperativa.
export function obtenerReporteVentas(cooperativaId: string, desde?: string, hasta?: string): ReporteVentas {
  const inicio = desde === undefined ? Number.NEGATIVE_INFINITY : new Date(desde).getTime();
  const fin = hasta === undefined ? Number.POSITIVE_INFINITY : new Date(hasta).getTime();
  const seleccionados = pedidos.filter((pedido) => pedido.cooperativaId === cooperativaId && new Date(pedido.creadoEn).getTime() >= inicio && new Date(pedido.creadoEn).getTime() <= fin);
  const pedidosPorEstado: Record<EstadoPedido, number> = { recibido: 0, preparado: 0, entregado: 0, cancelado: 0 };
  const ventas = new Map<string, { productoId: string; nombre: string; cantidadVendida: number; subtotal: number }>();
  let totalRecaudado = 0;
  for (const pedido of seleccionados) {
    pedidosPorEstado[pedido.estado] += 1;
    if (pedido.estado === 'cancelado') continue;
    totalRecaudado += pedido.total;
    for (const detalle of pedido.detalles) {
      const producto = productos.find((elemento) => elemento.id === detalle.productoId);
      const venta = ventas.get(detalle.productoId) ?? { productoId: detalle.productoId, nombre: producto?.nombre ?? detalle.productoId, cantidadVendida: 0, subtotal: 0 };
      venta.cantidadVendida += detalle.cantidad;
      venta.subtotal += detalle.cantidad * detalle.precioUnitario;
      ventas.set(detalle.productoId, venta);
    }
  }
  return { totalRecaudado, pedidosPorEstado, productos: [...ventas.values()].sort((a, b) => b.subtotal - a.subtotal) };
}

function esTransicionPermitida(estadoActual: EstadoPedido, estadoSiguiente: 'preparado' | 'entregado' | 'cancelado'): boolean {
  return (estadoActual === 'recibido' && (estadoSiguiente === 'preparado' || estadoSiguiente === 'cancelado')) || (estadoActual === 'preparado' && (estadoSiguiente === 'entregado' || estadoSiguiente === 'cancelado'));
}

// Cambia el estado del pedido y repone el stock si se cancela.
export function cambiarEstadoPedido(id: string, cooperativaId: string | null, estado: 'preparado' | 'entregado' | 'cancelado'): Pick<Pedido, 'id' | 'estado' | 'actualizadoEn'> {
  const pedido = buscarPedido(id);
  if (pedido.cooperativaId !== cooperativaId) throw new ErrorPedido(403, 'No tiene permisos para acceder a este recurso');
  if (!esTransicionPermitida(pedido.estado, estado)) throw new ErrorPedido(409, 'El estado actual no permite la transición solicitada');
  if (estado === 'cancelado') {
    const incrementos = pedido.detalles.map((linea) => ({ producto: productos.find((elemento) => elemento.id === linea.productoId), cantidad: linea.cantidad }));
    if (incrementos.some((linea) => linea.producto === undefined)) throw new ErrorPedido(404, 'El producto del pedido no existe');
    incrementos.forEach(({ producto, cantidad }) => { if (producto !== undefined) producto.stock += cantidad; });
  }
  pedido.estado = estado; pedido.actualizadoEn = new Date().toISOString();
  return { id: pedido.id, estado: pedido.estado, actualizadoEn: pedido.actualizadoEn };
}
