import { Provider } from "react-redux";
import { Catalogo } from "./catalogo/Catalogo";
import { Login } from "./autenticacion/Login";
import { store } from "./store/store";

const cooperativaIdInicial = "550e8400-e29b-41d4-a716-446655440000";

// Compone la autenticación y el catálogo bajo el store global.
export function App() {
  return (
    <Provider store={store}>
      <main>
        <Login />
        <Catalogo cooperativaId={cooperativaIdInicial} />
      </main>
    </Provider>
  );
}

export default App;
