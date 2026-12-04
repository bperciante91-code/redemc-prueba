# Proceso con IA

## Herramientas usadas

- **Claude (chat):** para entender conceptos (CORS, JWT, PDO, Ajax, Docker), revisar propuestas de código y diagnosticar el deploy en Railway.
- **Claude Code (terminal de VS Code):** para editar `index.html` y `validaciones.js` en el proyecto, revisando cada cambio antes de aceptarlo.
- **Claude (chat) para el documento de defensa:** para ordenar los argumentos y redactar este archivo.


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

## Algo que aprendí
1 Laragon es un paquete que instala todo lo necesario para desarrollar localmente: Apache, que es el servidor web y atiende las conexiones por el puerto 80 para que pueda abrir el proyecto en el navegador con localhost; PHP, que ejecuta el código del servidor; y MySQL, que es la base de datos donde guardo los registros.

1.1 Laragon me permite tener el entorno ya configurado en mi computadora, para que el proceso se dé en local sin instalar cada pieza por separado. Con Laragon levanto Apache, que escucha en el puerto 80 y sirve los archivos de la carpeta www, y MySQL, que escucha en el puerto 3306. Cuando abro localhost/RedEMCPruebaDesarrollo/index.html en el navegador, Apache devuelve la página. Luego el JavaScript pide listar.php también por el puerto 80. Apache le pasa ese pedido a PHP, que se conecta a MySQL por el puerto 3306, ejecuta el SELECT sobre la tabla personas y recibe las filas. PHP las convierte en JSON y se las devuelve a Apache, que las envía de vuelta al navegador, donde el JavaScript las muestra en la lista.

1.2 Lo que cambia para que la aplicación funcione en Railway es dónde corre y de dónde saca sus datos. Primero hago git commit y git push a la rama main del repositorio en GitHub. Railway detecta ese cambio y construye una imagen de Docker a partir del Dockerfile. Con la configuración de Docker se establece el entorno en el que corren Apache y PHP: Apache atiende los pedidos en el puerto 80 y PHP queda preparado para conectarse al servidor MySQL. La conexión en sí se define después, con las variables de entorno de cada servicio. Con esa imagen Railway levanta un contenedor donde Apache escucha en el puerto 80, igual que en Laragon. El dominio público que genera Railway apunta a ese puerto, así que el navegador pide index.html y listar.php al dominio en lugar de a localhost. El código PHP no cambia entre local y producción: toma el host, el puerto, el usuario, la contraseña y el nombre de la base desde variables de entorno. Al agregar el servicio MySQL, Railway crea esas variables solas (MYSQLHOST, MYSQLPORT, MYSQLUSER, MYSQLPASSWORD, MYSQLDATABASE) con una contraseña generada al azar, y yo no las elegí. Para que la aplicación las use, en la pestaña Variables del servicio PHP hay que referenciarlas con la sintaxis ${{MySQL.MYSQLHOST}} y las demás equivalentes, así el valor se copia desde la base sin escribirlo a mano. Por último, la base de Railway es una base separada de la local: la tabla personas tiene que crearse ahí con el mismo CREATE TABLE que usé en Laragon.

2 No conocía PHP cuando empecé la prueba. Tuve que aprender el lenguaje con un entorno local completo (Laragon, con Apache, PHP y MySQL) y una plataforma de deploy (Railway). Esta curva de aprendizaje fue el desafío más grande porque tuve que equilibrar el alcance, el tiempo y los recursos del proyecto.


