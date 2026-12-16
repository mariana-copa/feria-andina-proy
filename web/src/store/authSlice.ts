import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export type RolUsuario = "comprador" | "cooperativa";

export interface UsuarioAutenticado {
  id: string;
  email: string;
  nombre?: string;
  rol: RolUsuario;
  cooperativaId: string | null;
  localidad?: string | null;
}

interface RespuestaLogin {
  token: string;
  usuario: UsuarioAutenticado;
}

export interface AuthState {
  token: string | null;
  usuario: UsuarioAutenticado | null;
  estado: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

interface Credenciales {
  email: string;
  password: string;
}

// Envía las credenciales al backend y devuelve la sesión autenticada.
export const iniciarSesion = createAsyncThunk<RespuestaLogin, Credenciales, { rejectValue: string }>(
  "auth/iniciarSesion",
  async (credenciales, { rejectWithValue }) => {
    try {
      const respuesta = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credenciales),
      });

      if (!respuesta.ok) {
        const cuerpo: unknown = await respuesta.json().catch(() => null);
        if (typeof cuerpo === "object" && cuerpo !== null && "error" in cuerpo &&
          typeof cuerpo.error === "string") {
          return rejectWithValue(cuerpo.error);
        }
        return rejectWithValue("No se pudo iniciar sesión.");
      }

      return (await respuesta.json()) as RespuestaLogin;
    } catch {
      return rejectWithValue("No se pudo conectar con el servidor.");
    }
  },
);

const estadoInicial: AuthState = {
  token: null,
  usuario: null,
  estado: "idle",
  error: null,
};

// Gestiona la sesión y sus estados de carga.
const authSlice = createSlice({
  name: "auth",
  initialState: estadoInicial,
  reducers: {
    cerrarSesion(state) {
      state.token = null;
      state.usuario = null;
      state.estado = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(iniciarSesion.pending, (state) => {
        state.estado = "loading";
        state.error = null;
      })
      .addCase(iniciarSesion.fulfilled, (state, action) => {
        state.estado = "succeeded";
        state.token = action.payload.token;
        state.usuario = action.payload.usuario;
        state.error = null;
      })
      .addCase(iniciarSesion.rejected, (state, action) => {
        state.estado = "failed";
        state.error = action.payload ?? action.error.message ?? "Ocurrió un error inesperado.";
      });
  },
});

export const { cerrarSesion } = authSlice.actions;
export default authSlice.reducer;
