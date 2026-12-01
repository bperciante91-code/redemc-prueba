# Proceso con IA

## Herramientas usadas

- **Claude (chat):** para entender conceptos (CORS, JWT, PDO, Ajax, Docker), revisar propuestas de código y diagnosticar el deploy en Railway.
- **Claude Code (terminal de VS Code):** para editar `index.html` y `validaciones.js` en el proyecto, revisando cada cambio antes de aceptarlo.
- **Claude (chat) para el documento de defensa:** para ordenar los argumentos y redactar este archivo.

No usé IA para generar el proyecto completo: escribí y entendí cada parte, y la IA me ayudó a revisar, corregir y explicar.

## Prompts clave

1. **Validaciones y Ajax:** pedí una validación en el cliente con expresiones regulares y el envío con `fetch`, sin recargar la página, con mensajes que indicaran el problema puntual y sin perder los datos cargados.
2. **Duplicados por separado:** pedí que `guardar.php` revisara el email y el teléfono por separado antes de insertar, para que el mensaje dijera cuál de los dos ya existía.
3. **Paginado con Claude Code:** pedí un plan antes de tocar archivos, para revisar cada cambio: `listar.php` con `LIMIT` y `OFFSET` y botones de Anterior y Siguiente.
4. Plan con aprobación por partes: pedí un plan numerado (alertas, etiquetas, paginación, buscador) y después aprobé cada edición de a una, sin el modo automático, para revisar cada diff antes de aceptarlo.

## Algo que la IA propuso y corregí

- **Tablas en el listado:** la primera propuesta del listado usaba `<table>`. La consigna prohíbe las tablas y pide maquetar solo con `div`, así que la rechacé y pedí reemplazarlas por `div` con la grilla de Bootstrap.
- **Mensaje de duplicado genérico:** la base devolvía un error único para email o teléfono. Lo corregí con una comprobación previa por campo, para indicar cuál de los dos estaba repetido.
- **Stack:** en una primera etapa se sugirió React para la prueba. Lo descarté porque la consigna pide PHP, jQuery o JavaScript, Bootstrap y MySQL, y mantuve el stack pedido.
- Cambio fuera del plan: Claude Code propuso agregar espaciado al contenedor que no estaba en el plan. Lo revertí antes de seguir.
- Mensajes duplicados: al editar mostrarMensajes, la IA dejó un <p> por mensaje además de la alerta, y cada error aparecía dos veces. Lo corregí y verifiqué con Select-String que quedara un solo createElement("p"), el del aviso de éxito que luego se reemplazó.

## Algo que aprendí

No conocía PHP cuando empecé la prueba. Tuve que aprender el lenguaje, un entorno local completo (Laragon, con Apache, PHP y MySQL) y una plataforma de deploy (Railway) casi al mismo tiempo, en pocos días.

El mayor aprendizaje fue entender cómo se conectan esas piezas. En local, Laragon sirve los archivos desde `www` y PHP se conecta a MySQL con datos fijos. En Railway, eso cambia: el código tiene que correr dentro de un contenedor, las credenciales llegan por variables de entorno y el dominio público tiene que apuntar al puerto correcto. Entender esa diferencia me permitió diagnosticar el deploy sin perder tiempo en cambios al azar.

También aprendí a no depender de la IA para entender el código: cada cambio que aceptaba tenía que poder explicarlo, porque la defensa es mía.
