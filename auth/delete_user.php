
<?php
session_start();

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';

// Periksa hak akses Admin
if (
    !isset($_SESSION['admin_id']) ||
    ($_SESSION['admin_role'] ?? '') !== 'admin'
) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'message' => 'Akses ditolak.'
    ]);
    exit;
}

// Pastikan metode POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Metode tidak diizinkan.'
    ]);
    exit;
}

// Ambil ID pengguna
$id = (int)($_POST['id_pengguna'] ?? 0);

// Validasi ID
if ($id <= 0) {
    echo json_encode([
        'success' => false,
        'message' => 'ID pengguna tidak valid.'
    ]);
    exit;
}

// Hapus hanya akun dengan role user
$query = "DELETE FROM pengguna
          WHERE id_pengguna = ? AND role = 'user'";

$stmt = mysqli_prepare($conn, $query);
mysqli_stmt_bind_param($stmt, "i", $id);

if (mysqli_stmt_execute($stmt)) {
    if (mysqli_stmt_affected_rows($stmt) > 0) {
        echo json_encode([
            'success' => true,
            'message' => 'Pengguna berhasil dihapus.'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Pengguna tidak ditemukan.'
        ]);
    }
} else {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Gagal menghapus pengguna.'
    ]);
}

mysqli_stmt_close($stmt);
?>
