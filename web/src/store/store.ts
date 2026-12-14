import { configureStore } from "@reduxjs/toolkit";
import catalogoReducer from "../catalogo/catalogoSlice";
import authReducer from "./authSlice";
import carritoReducer from "../carrito/carritoSlice";
import cooperativaReducer from "../cooperativa/cooperativaSlice";

// Configura el store global de la aplicación.
export const store = configureStore({
  reducer: {
    catalogo: catalogoReducer,
    auth: authReducer,
    carrito: carritoReducer,
    cooperativa: cooperativaReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
