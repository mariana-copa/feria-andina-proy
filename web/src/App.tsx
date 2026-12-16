import { useEffect, useRef, useState } from "react";
import { Catalogo } from "./catalogo/Catalogo";
import { Login } from "./autenticacion/Login";
import { Carrito } from "./carrito/Carrito";
import { PanelCooperativa } from "./cooperativa/PanelCooperativa";
import { cerrarSesion } from "./store/authSlice";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import estilos from "./App.module.css";

// Compone el encabezado, el catálogo y las vistas según la sesión activa.
export function App() {
  const dispatch = useAppDispatch();
  const usuario = useAppSelector((state) => state.auth.usuario);
  const lineas = useAppSelector((state) => state.carrito.lineas);
  const [loginAbierto, setLoginAbierto] = useState(false);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const dialogoLogin = useRef<HTMLDialogElement>(null);
  const cantidadCarrito = lineas.reduce((total, linea) => total + linea.cantidad, 0);

  useEffect(() => {
    const dialogo = dialogoLogin.current;
    if (!dialogo) return;
    if (loginAbierto && !dialogo.open) dialogo.showModal();
    if (!loginAbierto && dialogo.open) dialogo.close();
  }, [loginAbierto]);

  useEffect(() => {
    if (usuario) setLoginAbierto(false);
  }, [usuario]);

  const nombre = usuario?.nombre?.trim() || usuario?.email.split("@")[0] || "";

  return (
    <main className={estilos.aplicacion}>
      {usuario?.rol === "cooperativa" ? (
        <>
          <header className={estilos.encabezado}>
            <p>Sesión de cooperativa</p>
            <button type="button" onClick={() => dispatch(cerrarSesion())}>Cerrar sesión</button>
          </header>
          <PanelCooperativa />
        </>
      ) : (
        <>
          <header className={estilos.encabezado}>
            <h1 className={estilos.marca}>Feria Andina</h1>
            {usuario ? (
              <div className={estilos.acciones}>
                <p>Hola, {nombre}</p>
                <button
                  className={estilos.botonCarrito}
                  type="button"
                  aria-expanded={carritoAbierto}
                  aria-controls="vista-carrito"
                  onClick={() => setCarritoAbierto((abierto) => !abierto)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" className={estilos.iconoCarrito}>
                    <path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 8H6" />
                    <circle cx="10" cy="20" r="1" />
                    <circle cx="18" cy="20" r="1" />
                  </svg>
                  <span>Carrito ({cantidadCarrito})</span>
                </button>
                <button type="button" onClick={() => dispatch(cerrarSesion())}>Cerrar sesión</button>
              </div>
            ) : (
              <button type="button" onClick={() => setLoginAbierto(true)}>Iniciar sesión</button>
            )}
          </header>
          <Catalogo />
          {usuario && carritoAbierto && (
            <>
              <button
                className={estilos.fondoCarrito}
                type="button"
                aria-label="Cerrar carrito"
                onClick={() => setCarritoAbierto(false)}
              />
              <aside id="vista-carrito" className={estilos.panelCarrito} aria-label="Tu carrito">
                <div className={estilos.encabezadoCarrito}>
                  <span className={estilos.tituloCarrito}>Tu carrito</span>
                  <button type="button" onClick={() => setCarritoAbierto(false)}>Cerrar</button>
                </div>
                <Carrito />
              </aside>
            </>
          )}
        </>
      )}
      <dialog
        ref={dialogoLogin}
        className={estilos.dialogo}
        aria-labelledby="titulo-dialogo-login"
        onCancel={() => setLoginAbierto(false)}
      >
        <Login onCerrar={() => setLoginAbierto(false)} />
      </dialog>
    </main>
  );
}

export default App;
