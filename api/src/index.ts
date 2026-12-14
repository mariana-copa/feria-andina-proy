import { app } from './app.js';
import { cargarPedidosSemilla } from './services/pedidos.service.js';

const puerto = Number(process.env.PORT ?? 3000);
cargarPedidosSemilla();
app.listen(puerto, () => {
  console.log(`Servidor escuchando en el puerto ${puerto}`);
});
