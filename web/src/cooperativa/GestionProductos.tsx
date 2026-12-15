import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import type { Producto } from "../catalogo/types";
import { crearProducto, editarProducto, listarProductosCooperativa } from "./cooperativaSlice";
import type { CambiosProducto, DatosProducto } from "./cooperativaSlice";
import styles from "./GestionProductos.module.css";

const formatoPrecio = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
type FormularioProducto = { nombre: string; descripcion: string; precio: string; stock: string; imagenUrl: string };
const formularioVacio: FormularioProducto = { nombre: "", descripcion: "", precio: "", stock: "", imagenUrl: "" };

// Gestiona el catálogo propio y los datos de cada producto.
export function GestionProductos() {
  const dispatch = useAppDispatch();
  const { productos = [], estadoProductos, errorProductos, paginaProductos, totalPaginasProductos } = useAppSelector((state) => state.cooperativa);
  const [formulario, setFormulario] = useState<FormularioProducto>(formularioVacio);
  const [productoEditado, setProductoEditado] = useState<Producto | null>(null);
  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [errorFormulario, setErrorFormulario] = useState("");

  useEffect(() => { void dispatch(listarProductosCooperativa(1)); }, [dispatch]);

  const abrirAlta = () => { setProductoEditado(null); setFormulario(formularioVacio); setMensaje(""); setErrorFormulario(""); setFormularioAbierto(true); };
  const abrirEdicion = (producto: Producto) => {
    setProductoEditado(producto);
    setFormulario({ nombre: producto.nombre, descripcion: producto.descripcion ?? "", precio: String(producto.precio), stock: String(producto.stock), imagenUrl: producto.imagenUrl ?? "" });
    setMensaje(""); setErrorFormulario(""); setFormularioAbierto(true);
  };

  const guardar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const precio = Number(formulario.precio);
    const stock = Number(formulario.stock);
    if (!formulario.nombre.trim()) { setErrorFormulario("Escribí el nombre del producto."); return; }
    if (!Number.isFinite(precio) || precio <= 0) { setErrorFormulario("El precio debe ser mayor que cero."); return; }
    if (!Number.isInteger(stock) || stock < 0) { setErrorFormulario("El stock debe ser un número entero igual o mayor que cero."); return; }
    setErrorFormulario("");
    const datos: DatosProducto = { nombre: formulario.nombre.trim(), descripcion: formulario.descripcion.trim() || null, precio, stock, imagenUrl: formulario.imagenUrl.trim() || null };
    if (productoEditado) {
      const cambios: CambiosProducto = {};
      if (datos.nombre !== productoEditado.nombre) cambios.nombre = datos.nombre;
      if (datos.descripcion !== productoEditado.descripcion) cambios.descripcion = datos.descripcion ?? null;
      if (datos.precio !== productoEditado.precio) cambios.precio = datos.precio;
      if (datos.stock !== productoEditado.stock) cambios.stock = datos.stock;
      if (datos.imagenUrl !== productoEditado.imagenUrl) cambios.imagenUrl = datos.imagenUrl ?? null;
      if (Object.keys(cambios).length === 0) { setMensaje("No hiciste cambios en este producto."); return; }
      const resultado = await dispatch(editarProducto({ id: productoEditado.id, cambios }));
      if (editarProducto.fulfilled.match(resultado)) { setFormularioAbierto(false); setMensaje("Producto actualizado."); }
      else setErrorFormulario(resultado.payload ?? "No se pudo actualizar el producto.");
    } else {
      const resultado = await dispatch(crearProducto(datos));
      if (crearProducto.fulfilled.match(resultado)) { setFormularioAbierto(false); setFormulario(formularioVacio); setMensaje("Producto creado."); }
      else setErrorFormulario(resultado.payload ?? "No se pudo crear el producto.");
    }
  };

  const darDeBaja = async (producto: Producto) => {
    if (!window.confirm(`¿Querés dar de baja “${producto.nombre}”?`)) return;
    const resultado = await dispatch(editarProducto({ id: producto.id, cambios: { activo: false } }));
    if (editarProducto.fulfilled.match(resultado)) setMensaje(`${producto.nombre} se dio de baja.`);
    else setMensaje(resultado.payload ?? "No se pudo dar de baja el producto.");
  };

  return (
    <section className={styles.marco} aria-labelledby="productos-titulo">
      <header className={styles.encabezado}>
        <div><p className={styles.origen}>Productos de tu cooperativa</p><h1 id="productos-titulo">Mis productos</h1></div>
        <button className={styles.botonNuevo} type="button" onClick={abrirAlta}>+ Nuevo producto</button>
      </header>
      {mensaje && <p className={styles.aviso} role="status">{mensaje}</p>}
      {errorProductos && <p className={styles.error} role="alert">{errorProductos}</p>}
      {estadoProductos === "loading" && <p className={styles.aviso} role="status">Cargando tus productos…</p>}
      {estadoProductos === "succeeded" && productos.length === 0 && <p className={styles.aviso}>Todavía no cargaste productos. Agregá el primero para mostrarlo en la feria.</p>}
      {productos.length > 0 && <div className={styles.grilla}>
        {productos.map((producto) => <article className={styles.tarjeta} key={producto.id}>
          {producto.imagenUrl ? <img className={styles.foto} src={producto.imagenUrl} alt={producto.nombre} loading="lazy" /> : <div className={styles.sinFoto} role="img" aria-label={`Sin foto de ${producto.nombre}`}><span>Hecho en la feria</span></div>}
          <div className={styles.detalle}>
            <h2 title={producto.nombre}>{producto.nombre}</h2>
            <p className={styles.descripcion}>{producto.descripcion || "Sin descripción"}</p>
            <p className={styles.precio}>{formatoPrecio.format(producto.precio)}</p>
            <p className={producto.stock > 0 ? styles.stock : styles.sinStock}>{producto.stock > 0 ? `Disponible: ${producto.stock}` : "Sin stock"}</p>
            <div className={styles.acciones}><button type="button" onClick={() => abrirEdicion(producto)}>Editar</button><button type="button" className={styles.baja} onClick={() => void darDeBaja(producto)}>Dar de baja</button></div>
          </div>
        </article>)}
      </div>}
      {totalPaginasProductos > 1 && <div className={styles.paginacion}><button type="button" disabled={paginaProductos <= 1} onClick={() => void dispatch(listarProductosCooperativa(paginaProductos - 1))}>Anterior</button><span>Página {paginaProductos} de {totalPaginasProductos}</span><button type="button" disabled={paginaProductos >= totalPaginasProductos} onClick={() => void dispatch(listarProductosCooperativa(paginaProductos + 1))}>Siguiente</button></div>}
      {formularioAbierto && <div className={styles.fondoFormulario}>
        <form className={styles.formulario} noValidate onSubmit={(evento) => void guardar(evento)} aria-labelledby="formulario-titulo">
          <h2 id="formulario-titulo">{productoEditado ? "Editar producto" : "Nuevo producto"}</h2>
          <label htmlFor="imagenUrl">Dirección de la imagen</label><input id="imagenUrl" name="imagenUrl" type="url" value={formulario.imagenUrl} onChange={(evento) => setFormulario({ ...formulario, imagenUrl: evento.target.value })} />
          <div className={styles.previsualizacion}>{formulario.imagenUrl.trim() ? <img src={formulario.imagenUrl} alt={`Vista previa: ${formulario.nombre || "producto"}`} /> : <div className={styles.sinFoto} role="img" aria-label="Vista previa sin foto"><span>Hecho en la feria</span></div>}</div>
          <label htmlFor="nombre">Nombre</label><input id="nombre" name="nombre" value={formulario.nombre} onChange={(evento) => setFormulario({ ...formulario, nombre: evento.target.value })} />
          <label htmlFor="descripcion">Descripción</label><textarea id="descripcion" name="descripcion" rows={3} value={formulario.descripcion} onChange={(evento) => setFormulario({ ...formulario, descripcion: evento.target.value })} />
          <label htmlFor="precio">Precio</label><input id="precio" name="precio" type="number" min="0.01" step="0.01" value={formulario.precio} onChange={(evento) => setFormulario({ ...formulario, precio: evento.target.value })} />
          <label htmlFor="stock">Stock</label><input id="stock" name="stock" type="number" min="0" step="1" value={formulario.stock} onChange={(evento) => setFormulario({ ...formulario, stock: evento.target.value })} />
          {errorFormulario && <p className={styles.error} role="alert">{errorFormulario}</p>}
          <div className={styles.accionesFormulario}><button type="submit">{productoEditado ? "Guardar cambios" : "Crear producto"}</button><button type="button" className={styles.baja} onClick={() => setFormularioAbierto(false)}>Cerrar</button></div>
        </form>
      </div>}
    </section>
  );
}
