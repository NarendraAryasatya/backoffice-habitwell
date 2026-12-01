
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

$id = (int)($_POST['id'] ?? 0);

if ($id <= 0) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'message' => 'ID kategori tidak valid.'
    ]);
    exit;
}

// Memeriksa apakah kategori memiliki kebiasaan terkait
$check = mysqli_prepare(
    $conn,
    "SELECT COUNT(*) AS total
     FROM kebiasaan
     WHERE id_kategori = ?"
);

mysqli_stmt_bind_param($check, "i", $id);
mysqli_stmt_execute($check);

$result = mysqli_stmt_get_result($check);
$row = mysqli_fetch_assoc($result);

if ((int)$row['total'] > 0) {
    http_response_code(409);
    echo json_encode([
        'success' => false,
        'message' => 'Kategori tidak dapat dihapus karena masih memiliki kebiasaan terkait.'
    ]);
    exit;
}

// Menghapus hanya kategori yang dipilih
$query = mysqli_prepare(
    $conn,
    "DELETE FROM kategori WHERE id_kategori = ?"
);

mysqli_stmt_bind_param($query, "i", $id);

if (mysqli_stmt_execute($query) && mysqli_stmt_affected_rows($query) > 0) {
    echo json_encode([
        'success' => true,
        'message' => 'Kategori berhasil dihapus.'
    ]);
} else {
    http_response_code(404);
    echo json_encode([
        'success' => false,
        'message' => 'Kategori tidak ditemukan atau gagal dihapus.'
    ]);
}
?>
