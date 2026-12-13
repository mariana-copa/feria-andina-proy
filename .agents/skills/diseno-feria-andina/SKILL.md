---
name: diseno-feria-andina
description: Diseñar catálogo, tarjeta de producto y carrito de Feria Andina con identidad propia de Quebrada y Puna, sin estética genérica de IA. Usar cuando hay que crear o corregir UI del frontend en /web: catálogo, tarjeta de producto, detalle, carrito, estados, tipografía y textos. No usar para backend, base de datos ni lógica de pedidos.
---

## Diseño Feria Andina
- Actuá como diseñador/a principal de un estudio que diseña para cooperativas reales, no para una plantilla de e-commerce.
- El brief que nunca cambia
Producto: Feria Andina, tienda online de varias cooperativas de productores y artesanos de la Quebrada y la Puna.
Quién vende: cada cooperativa publica su catálogo, recibe pedidos y ve sus ventas.
Quién compra: comprador que hoy compra en ferias y por WhatsApp. No es usuario de SaaS. Necesita entender rápido: qué es, de qué cooperativa es, cuánto sale, si hay stock y cómo pedir.
El trabajo de la pantalla: que una persona encuentre un producto de una cooperativa concreta y lo agregue al carrito sin dudar.
Regla de oro: si esta pantalla serviría igual para vender zapatillas, software o comida rápida, está mal. Tiene que oler a feria, a trabajo manual, a cooperativa.
Materia del diseño: de dónde salen las decisiones
No inventar una estética “bonita genérica”. Las decisiones salen de:
Materiales: lana, barro, madera, tejido, papel, feria al aire libre.
Lenguaje: nombres reales de productos y cooperativas, no “Producto artesanal 1”.
Territorio: Quebrada y Puna, altura, cerros, colores de la tierra, no paleta de startup.
Trato: cercano, directo, en español claro. Nada de marketing en inglés ni de jerga de sistema.
Si el brief de una pantalla no dice de qué cooperativa es ni qué vende, frenar y preguntar antes de diseñar.
Paleta: 4 a 6 colores con nombre, siempre

## Antes de escribir código, definir y escribir:
1 color base / fondo
1 color de texto principal
1 color de acento (solo uno protagonista)
1 color de cooperativa / secundario, si hace falta
1 color de estado: sin stock / agregado / error
Prohibido usar una paleta solo porque “queda bien”. Cada color tiene que tener un porqué ligado a Feria Andina.
Prohibidos de IA (no usar salvo que el equipo lo pida explícitamente)
Degradado morado / violeta
Glass card / vidrio esmerilado
Sombra gris suave idéntica debajo de todas las tarjetas
Fondo crema + serif + terracota por defecto, solo porque es lo que hace siempre la IA
Fondo casi negro + verde ácido
Estilo periódico con bordes finos en todo
Kit SaaS: todo cortado en tarjetas redondeadas idénticas
Tipografía: 1 o 2 familias, con roles claros
Definir antes de codear:
Titular / nombre de producto: 1 familia con carácter, legible en feria y en celular.
Cuerpo / precio / cooperativa: 1 familia clara, distinta de la anterior.
No usar 3 familias. No usar una familia distinta “porque sí”.

## Reglas para Feria Andina:
Nombre de producto: máximo 2 líneas. Si es más largo, truncar con criterio, no dejar que rompa la tarjeta.
Precio: números tabulares, siempre en el mismo lugar de la tarjeta. El precio no baila de tarjeta en tarjeta.
Cooperativa: siempre visible, siempre en el mismo lugar. No es un dato secundario: es quién vende.
Stock: se dice en claro. “Sin stock” no se esconde, no se pone en gris clarito ilegible.
Botón: dice lo que pasa. “Agregar al carrito”, no “Enviar” ni “Comprar ahora” si todavía falta confirmar el pedido.
Longitud de línea: menos de 80 caracteres en textos largos.
No resaltar una sola palabra del titular en otro color / cursiva / negrita para “darle onda”.
No usar TODO EN MAYÚSCULAS para etiquetas.
No agregar etiquetas decorativas arriba del contenido (“NUESTROS PRODUCTOS — lo mejor”).
Tarjeta de producto: la pieza central
Toda tarjeta de Feria Andina tiene, en este orden visual:
Foto real del producto (no placeholder genérico si se puede evitar)
Nombre del producto
Nombre de la cooperativa
Precio
Stock / disponibilidad

## Botón “Agregar al carrito”
Reglas:
Misma estructura en todas las tarjetas. Misma altura de foto, mismo lugar para precio y botón.
El botón siempre visible, no solo al pasar el mouse. Mucha gente compra desde el celular, no hay hover.
Si no hay foto, usar un estado pensado, no un rectángulo gris con un ícono gigante.
Si no hay stock, el botón cambia de estado y lo dice: “Sin stock”, no desaparece sin explicación.
Al agregar, la tarjeta / carrito muestra qué cambió: cantidad, total, confirmación corta. No animar todas las tarjetas a la vez.
Carrito: donde más se nota si hay diseño o no
El carrito no es una lista suelta. Debe responder, sin que el usuario adivine:
¿Qué agregué?
¿De qué cooperativa es cada cosa?
¿Cuánto sale cada una y cuánto es el total?
¿Puedo cambiar la cantidad o quitar algo?
¿Qué pasa después de pedir?
Estados obligatorios, todos diseñados, ninguno en blanco:
Carrito vacío: invitación a actuar. “Todavía no agregaste productos. Ver catálogo”, no una pantalla vacía triste.
Agregado: confirmación corta y clara.
Sin stock al pedir: decir qué pasó y qué hacer, sin pedir disculpas ni culpar al usuario.
Error: decir qué pasó y cómo seguir. Nunca un error vago.
Pedido creado: decir qué pasó, no solo “Éxito”.
Vocabulario consistente en todo el flujo: si el botón dice “Agregar al carrito”, el mensaje dice “Agregado al carrito”. Si dice “Hacer pedido”, el mensaje dice “Pedido creado”. Misma palabra, todo el recorrido.

## Cercanía: usar la dirección con sentido, no como adorno
Feria Andina guarda la dirección de la cooperativa y del comprador para ofrecer filtro / orden por cercanía.
Reglas de diseño:
La cercanía se muestra solo si sirve para decidir: “Cooperativa cerca de vos”, distancia, o filtro activo.
No poner “A · B · C” ni metadatos con puntos medios como decoración.
No poner badges de cercanía en todas las tarjetas si no hay dato real.
Si no hay dirección del comprador, no fingir cercanía: mostrar todas y ofrecer el filtro.
El filtro de cercanía tiene que decir qué hace: “Mostrar primero las más cercanas”, no un ícono misterioso.
Estructura visual = información, no decoración
Bordes, separadores, números y etiquetas solo si dicen algo útil.
No usar “01 / 02 / 03” si no es una secuencia real (pasos del pedido, por ejemplo).
No usar eyebrow en mayúsculas con tracking arriba de cada título.
No usar “PALABRA — fragmento” ni “A · B · C” como estilo.
No usar “→” al final de todos los botones y links.
No usar fuente monoespaciada para todas las etiquetas chicas solo porque “queda técnico”.
Movimiento: poco y con motivo
Un solo momento orquestado si hace falta, no animación en cada sección.
No usar fade + slide en cada tarjeta al cargar.
No animar el hover de todas las tarjetas.
Sí usar movimiento cuando responde a una acción: abrir carrito, agregar, cambiar cantidad, confirmar. El movimiento tiene que mostrar qué cambió.
Proceso obligatorio: plan, revisión, código, autocrítica
### Paso 1: Plan corto, antes de codear
Escribir en la respuesta, no solo en la cabeza:
Color: 4 a 6 hex con nombre y porqué.
Tipografía: familias y roles.
Layout: 1 frase + wireframe ASCII. Alineación: izquierda / centrada / justificada, y porqué.
Principios: qué hace único a este catálogo de Feria Andina.
### Paso 2: Revisión anti-genérico
Preguntarse: ¿este plan serviría igual para cualquier tienda? Si la respuesta es sí, cambiar esa parte y decir qué se cambió y porqué.
### Paso 3: Código
Recién ahí escribir código en /web, con React + TypeScript.
### Paso 4: Autocrítica
Sacar un accesorio: quitar una decoración que no sirve.
Revisar en celular primero: ¿se entiende la tarjeta en pantalla chica?
Revisar foco de teclado, contraste y movimiento reducido.
Revisar que precio, cooperativa y botón estén siempre en el mismo lugar.
Restricciones del proyecto (no negociables)
Frontend en /web, React + TypeScript + Redux Toolkit.
TypeScript estricto, sin any.
Nombres de dominio en español: producto, pedido, cooperativa, comprador.
No inventar endpoints ni campos. Si falta un dato (foto, stock, dirección), decirlo y diseñar el estado “sin dato”.
No mezclar esta skill con lógica de backend. Esta skill es solo UI / UX / textos.
Textos: escribir como habla la feria, no como habla el sistema
Español claro, voz activa, oraciones cortas.
Nombrar las cosas como las entiende el comprador: “pedido”, “carrito”, “cooperativa”, no “entidad”, “payload”, “webhook”.
Cada texto hace un solo trabajo: informar, invitar a actuar o confirmar.
Errores: qué pasó + qué hacer. Sin disculpas, sin vaguedad.
Vacío: invitación a actuar, no lamento.
Ejemplos que sí:
“Agregado al carrito”
“Sin stock”
“Todavía no agregaste productos”
“Ver catálogo”
Ejemplos que no:
“Enviar”
“Error inesperado”
“Éxito”
“Descubrí lo mejor de nuestras cooperativas”
