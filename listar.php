<?php
header('Content-Type: application/json; charset=utf-8');

// Página pedida: se convierte a entero y nunca baja de 1
$porPagina = 8;
$pagina = (int) ($_GET['pagina'] ?? 1);
if ($pagina < 1) {
    $pagina = 1;
}

// Texto de búsqueda (opcional), sin espacios sobrantes
$q = isset($_GET['q']) && is_string($_GET['q']) ? trim($_GET['q']) : '';

// Orden: solo tres valores permitidos; cualquier otro cae en fecha
$ordenesPermitidos = [
    'fecha'       => 'ORDER BY id DESC',
    'nombre_asc'  => 'ORDER BY nombre ASC, id DESC',
    'nombre_desc' => 'ORDER BY nombre DESC, id DESC',
];
$orden = isset($_GET['orden']) && is_string($_GET['orden']) ? $_GET['orden'] : 'fecha';
if (!isset($ordenesPermitidos[$orden])) {
    $orden = 'fecha';
}
$orderBy = $ordenesPermitidos[$orden];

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

    // Filtro opcional por nombre o correo
    $where = '';
    $parametros = [];
    if ($q !== '') {
        // Escapamos \, % y _ para que LIKE busque el texto tal cual
        $escapado = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $q);
        $patron = '%' . $escapado . '%';
        $where = 'WHERE nombre LIKE :q_nombre OR email LIKE :q_email';
        $parametros = [':q_nombre' => $patron, ':q_email' => $patron];
    }

    // Total de páginas (al menos 1, aunque no haya registros)
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM personas $where");
    foreach ($parametros as $marcador => $valor) {
        $stmt->bindValue($marcador, $valor, PDO::PARAM_STR);
    }
    $stmt->execute();
    $total = (int) $stmt->fetchColumn();
    $totalPaginas = max(1, (int) ceil($total / $porPagina));
    if ($pagina > $totalPaginas) {
        $pagina = $totalPaginas;
    }
    $desplazamiento = ($pagina - 1) * $porPagina;

    // 8 registros de la página pedida, en el orden elegido
    $stmt = $pdo->prepare(
        "SELECT id, nombre, email, telefono, fecha_insercion FROM personas
         $where
         $orderBy LIMIT :limite OFFSET :desplazamiento"
    );
    foreach ($parametros as $marcador => $valor) {
        $stmt->bindValue($marcador, $valor, PDO::PARAM_STR);
    }
    $stmt->bindValue(':limite', $porPagina, PDO::PARAM_INT);
    $stmt->bindValue(':desplazamiento', $desplazamiento, PDO::PARAM_INT);
    $stmt->execute();
    $registros = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'ok' => true,
        'registros' => $registros,
        'pagina' => $pagina,
        'totalPaginas' => $totalPaginas,
        'q' => $q,
        'orden' => $orden
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'errores' => ['Error al obtener los datos']]);
}
