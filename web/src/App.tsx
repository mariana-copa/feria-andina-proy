import { Provider } from "react-redux";
import { Catalogo } from "./catalogo/Catalogo";
import { Login } from "./autenticacion/Login";
import { store } from "./store/store";
import { Carrito } from "./carrito/Carrito";

// Compone la autenticación y el catálogo bajo el store global.
export function App() {
  return (
    <Provider store={store}>
      <main>
        <Login />
        <Catalogo />
        <Carrito />
      </main>
    </Provider>
  );
}

export default App;
