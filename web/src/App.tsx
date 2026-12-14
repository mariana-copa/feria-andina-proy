import { Provider } from "react-redux";
import { Catalogo } from "./catalogo/Catalogo";
import { Login } from "./autenticacion/Login";
import { store } from "./store/store";
import { Carrito } from "./carrito/Carrito";
import { PanelCooperativa } from "./cooperativa/PanelCooperativa";
import { useAppSelector } from "./store/hooks";

// Compone la autenticación y el catálogo bajo el store global.
export function App() {
  const usuario = useAppSelector((state) => state.auth.usuario);
  return (
    <Provider store={store}>
      <main>
        <Login />
        {usuario?.rol === "cooperativa" ? (
          <PanelCooperativa />
        ) : (
          <>
            <Catalogo />
            <Carrito />
          </>
        )}
      </main>
    </Provider>
  );
}

export default App;
