import { configureStore } from "@reduxjs/toolkit";
import catalogoReducer from "../catalogo/catalogoSlice";

// Configura el store global de la aplicación.
export const store = configureStore({
  reducer: {
    catalogo: catalogoReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
