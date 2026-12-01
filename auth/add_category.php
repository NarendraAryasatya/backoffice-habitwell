
<?php
session_start();

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';

// Memeriksa login Admin
if (
    !isset($_SESSION['admin_id']) ||
    ($_SESSION['admin_role'] ?? '') !== 'admin'
) {
    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'Akses ditolak. Silakan login sebagai Admin.'
    ]);

    exit;
}

// Memastikan metode POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Metode tidak diizinkan.'
    ]);

    exit;
}

// Mengambil data formulir
$name = trim($_POST['name'] ?? '');
$slug = trim($_POST['slug'] ?? '');
$icon = trim($_POST['icon'] ?? '');
$status = trim($_POST['status'] ?? '');
$desc = trim($_POST['desc'] ?? '');

// Validasi
if (
    $name === '' ||
    $slug === '' ||
    $icon === '' ||
    $desc === ''
) {
    http_response_code(422);

    echo json_encode([
        'success' => false,
        'message' => 'Semua field wajib diisi.'
    ]);

    exit;
}

if (!in_array($status, ['Aktif', 'Nonaktif'], true)) {
    http_response_code(422);

    echo json_encode([
        'success' => false,
        'message' => 'Status kategori tidak valid.'
    ]);

    exit;
}

// Memeriksa slug duplikat
$check = mysqli_prepare(
    $conn,
    "SELECT id_kategori FROM kategori WHERE slug = ?"
);

mysqli_stmt_bind_param($check, "s", $slug);
mysqli_stmt_execute($check);

$duplicate = mysqli_stmt_get_result($check);

if (mysqli_num_rows($duplicate) > 0) {
    http_response_code(409);

    echo json_encode([
        'success' => false,
        'message' => 'Slug kategori sudah digunakan.'
    ]);

    exit;
}

// Menyimpan kategori ke MySQL
$query = mysqli_prepare(
    $conn,
    "INSERT INTO kategori
    (nama_kategori, slug, ikon_kategori, status, deskripsi)
    VALUES (?, ?, ?, ?, ?)"
);

mysqli_stmt_bind_param(
    $query,
    "sssss",
    $name,
    $slug,
    $icon,
    $status,
    $desc
);

if (mysqli_stmt_execute($query)) {
    echo json_encode([
        'success' => true,
        'message' => 'Kategori berhasil ditambahkan.'
    ]);
} else {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal menambahkan kategori.'
    ]);
}
?>
