import { useDispatch, useSelector } from "react-redux";
import type { TypedUseSelectorHook } from "react-redux";
import type { AppDispatch, RootState } from "./store";

// Expone el dispatch tipado de la aplicación.
export const useAppDispatch = () => useDispatch<AppDispatch>();

// Expone el selector tipado para leer el estado global.
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
