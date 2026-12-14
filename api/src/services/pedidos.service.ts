export type EstadoPedido = 'recibido' | 'preparado' | 'entregado' | 'cancelado';
interface ProductoMemoria { id: string; cooperativaId: string; nombre: string; precio: number; stock: number; activo: boolean }
interface DetallePedido { productoId: string; cantidad: number; precioUnitario: number }
interface Pedido { id: string; compradorId: string; cooperativaId: string; estado: EstadoPedido; total: number; creadoEn: string; actualizadoEn: string; detalles: DetallePedido[] }
export class ErrorPedido extends Error { constructor(public readonly codigo: number, mensaje: string) { super(mensaje); } }
type FiltroEstadoPedido = EstadoPedido | undefined;

const cooperativaInicial = '550e8400-e29b-41d4-a716-446655440000';
let cooperativas = new Set<string>([cooperativaInicial]);
let productos: ProductoMemoria[] = [];
let pedidos: Pedido[] = [];
let secuencia = 1;

// Restablece el estado del módulo para aislar pruebas.
export function reiniciarPedidos(): void { cooperativas = new Set([cooperativaInicial]); productos = []; pedidos = []; secuencia = 1; }
// Permite preparar productos de memoria en pruebas y escenarios locales.
export function configurarProductosPedidos(elementos: ProductoMemoria[]): void { productos = elementos.map((elemento) => ({ ...elemento })); }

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
