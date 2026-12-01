<?php
header('Content-Type: application/json; charset=utf-8');

// Solo aceptamos POST (lo que envía el formulario)
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'errores' => ['Método no permitido']]);
    exit;
}

// Leemos los datos y les quitamos espacios sobrantes
$nombre   = trim($_POST['nombre'] ?? '');
$email    = trim($_POST['email'] ?? '');
$telefono = trim($_POST['telefono'] ?? '');

// Validamos en el servidor, con las mismas reglas que validaciones.js
$errores = [];

if ($nombre === '' || !preg_match('/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]+$/u', $nombre)) {
    $errores[] = 'El nombre solo puede tener letras y espacios';
}
if ($email === '' || !preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]+$/', $email)) {
    $errores[] = 'El correo no tiene un formato válido, por ejemplo nombre@dominio.com';
}
if ($telefono !== '' && !preg_match('/^09[0-9]{7}$/', $telefono)) {
    $errores[] = 'El teléfono debe tener 9 dígitos y empezar con 09';
}

if (count($errores) > 0) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'errores' => $errores]);
    exit;
}

// Datos de conexión: en Railway vienen de variables de entorno;
// si no existen (en Laragon), se usan los valores locales
$host    = getenv('MYSQLHOST') ?: '127.0.0.1';
$puerto  = getenv('MYSQLPORT') ?: '3306';
$base    = getenv('MYSQLDATABASE') ?: 'redemc_prueba';
$usuario = getenv('MYSQLUSER') ?: 'root';
$clave   = getenv('MYSQLPASSWORD') ?: '';

try {
    $pdo = new PDO(
        "mysql:host=$host;port=$puerto;dbname=$base;charset=utf8mb4",
        $usuario,
        $clave,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    // Comprobamos duplicados por separado para indicar el problema puntual
    $duplicados = [];

    $stmt = $pdo->prepare('SELECT COUNT(*) FROM personas WHERE email = :email');
    $stmt->execute([':email' => $email]);
    if ($stmt->fetchColumn() > 0) {
        $duplicados[] = 'Ya existe un registro con ese correo';
    }

    if ($telefono !== '') {
        $stmt = $pdo->prepare('SELECT COUNT(*) FROM personas WHERE telefono = :telefono');
        $stmt->execute([':telefono' => $telefono]);
        if ($stmt->fetchColumn() > 0) {
            $duplicados[] = 'Ya existe un registro con ese teléfono';
        }
    }

    if (count($duplicados) > 0) {
        http_response_code(409);
        echo json_encode(['ok' => false, 'errores' => $duplicados]);
        exit;
    }

    // Sentencia preparada: los datos viajan separados del SQL
    $stmt = $pdo->prepare(
        'INSERT INTO personas (nombre, email, telefono) VALUES (:nombre, :email, :telefono)'
    );
    $stmt->execute([
        ':nombre'   => $nombre,
        ':email'    => $email,
        ':telefono' => $telefono === '' ? null : $telefono,
    ]);

    // Leemos el registro recién insertado para devolverlo al JavaScript
    $id = $pdo->lastInsertId();
    $stmt = $pdo->prepare('SELECT id, nombre, email, telefono, fecha_insercion FROM personas WHERE id = :id');
    $stmt->execute([':id' => $id]);
    $registro = $stmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode(['ok' => true, 'registro' => $registro]);

} catch (PDOException $e) {
    // 23000 = violación de restricción UNIQUE (respaldo para inserciones casi simultáneas)
    if ($e->getCode() === '23000') {
        http_response_code(409);
        echo json_encode(['ok' => false, 'errores' => ['Ya existe un registro con ese correo o teléfono']]);
    } else {
        http_response_code(500);
        echo json_encode(['ok' => false, 'errores' => ['Error al guardar los datos']]);
    }
}