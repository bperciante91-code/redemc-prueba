# RedEMC - Prueba de desarrollo web

Formulario de registro de personas con validaciones en el cliente y en el servidor, guardado por Ajax en MySQL y listado paginado de 8 registros por página.

**Demo:** https://redemc-prueba-production-3953eea7.up.railway.app

## Stack

- HTML, CSS y Bootstrap, con maquetado solo con `div` (sin tablas).
- JavaScript con `fetch` para Ajax.
- PHP 8.3 con PDO y sentencias preparadas.
- MySQL 8.4.

## Archivos

- `index.html: formulario, buscador por nombre o correo, listado y paginado.
- validaciones.js: validaciones en el cliente, envío por Ajax, render del listado, buscador con espera de 300 ms y botones de paginado con el indicador "Página X de Y".
- `guardar.php`: valida de nuevo en el servidor, revisa duplicados de email y teléfono por separado, e inserta el registro.
- `listar.php: devuelve una página de hasta 8 registros, del más reciente al más antiguo, y filtra por nombre o correo con el parámetro q.
- `personas.sql`: estructura de la tabla `personas`.
- `Dockerfile`: imagen de PHP 8.3 con Apache y las extensiones `pdo` y `pdo_mysql`.

## Ejecutar en local (Laragon)
Laragon es un entorno de desarrollo local para Windows que reúne en un solo programa el servidor web Apache, PHP y MySQL, con una base de
datos gestionada desde HeidiSQL. Permite probar la aplicación en `localhost` antes de subirla a un servidor, sin instalar cada componente por separado.
Los archivos del proyecto van en `C:\laragon\www\`, que es la carpeta que Apache publica como raíz del sitio.
1. Crear la base: `CREATE DATABASE redemc_prueba;`
2. Ejecutar `personas.sql` sobre esa base.
3. Copiar la carpeta en `C:\laragon\www\` y abrir `http://localhost/RedEMCPruebaDesarrollo/index.html`.

Sin variables de entorno, los archivos PHP usan por defecto `127.0.0.1`, puerto `3306`, usuario `root`, sin contraseña y base `redemc_prueba`.

## Deploy en Railway

1. **Proyecto y base de datos:** se creó un proyecto en Railway con un servicio **MySQL**. Railway crea automáticamente la base `railway` y sus credenciales. Se ejecutó `personas.sql` en esa base desde HeidiSQL, conectándose con el acceso público del servicio, que después se quitó.
2. **Servicio PHP:** se agregó un servicio desde el repositorio de GitHub. Railway detecta el `Dockerfile`, construye la imagen y la publica.
3. **Variables de entorno:** en el servicio PHP se cargaron referencias a las variables del servicio MySQL:
   - `MYSQLHOST` = `${{MySQL.MYSQLHOST}}`
   - `MYSQLPORT` = `${{MySQL.MYSQLPORT}}`
   - `MYSQLDATABASE` = `${{MySQL.MYSQLDATABASE}}`
   - `MYSQLUSER` = `${{MySQL.MYSQLUSER}}`
   - `MYSQLPASSWORD` = `${{MySQL.MYSQLPASSWORD}}`

   Railway reemplaza cada referencia por el valor real. Así las credenciales no quedan en el código del repositorio. Los archivos PHP las leen con `getenv()`, y si no existen usan los valores locales de Laragon.
4. **Dominio público:** en **Settings > Networking** se generó un dominio público con puerto de destino `80`, que es el que escucha Apache dentro del contenedor.

Cada `push` a la rama `main` del repositorio dispara un nuevo deploy automático.
