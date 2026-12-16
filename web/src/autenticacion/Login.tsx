import { useState, type FormEvent } from "react";
import { cerrarSesion, iniciarSesion } from "../store/authSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import estilos from "./Login.module.css";

type LoginProps = { onCerrar?: () => void };

// Permite iniciar sesión o muestra los datos de la sesión activa.
export function Login({ onCerrar }: LoginProps = {}) {
  const dispatch = useAppDispatch();
  const { usuario, estado, error } = useAppSelector((state) => state.auth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);

  if (usuario !== null) {
    return (
      <section className={estilos.contenedor} aria-label="Sesión">
        <p>Sesión iniciada como <strong>{usuario.email}</strong></p>
        <p>Rol: {usuario.rol}</p>
        <button type="button" onClick={() => dispatch(cerrarSesion())}>Cerrar sesión</button>
      </section>
    );
  }

  function enviarFormulario(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (email.trim() === "" || password.trim() === "") {
      setErrorValidacion("Ingresá tu correo y contraseña para continuar.");
      return;
    }
    setErrorValidacion(null);
    void dispatch(iniciarSesion({ email, password }));
  }

  return (
    <section className={estilos.contenedor} aria-label="Iniciar sesión">
      <header className={estilos.encabezado}>
        <h1 id="titulo-dialogo-login">Iniciar sesión</h1>
        {onCerrar && <button className={estilos.cerrar} type="button" onClick={onCerrar}>Cerrar</button>}
      </header>
      <form className={estilos.formulario} onSubmit={enviarFormulario} noValidate>
        <label htmlFor="login-email">Correo electrónico</label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(evento) => setEmail(evento.target.value)}
          required
        />
        <label htmlFor="login-password">Contraseña</label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(evento) => setPassword(evento.target.value)}
          required
        />
        {errorValidacion !== null && <p role="alert">{errorValidacion}</p>}
        {error !== null && <p role="alert">{error}</p>}
        <button type="submit" disabled={estado === "loading"}>
          {estado === "loading" ? "Ingresando..." : "Ingresar"}
        </button>
      </form>
    </section>
  );
}

export default Login;
