-- Estructura de la tabla personas (prueba RedEMC)
-- Base de datos: railway (en Railway) o redemc_prueba (en local)

CREATE TABLE personas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    telefono VARCHAR(9) NULL UNIQUE,
    fecha_insercion DATETIME DEFAULT CURRENT_TIMESTAMP
);
