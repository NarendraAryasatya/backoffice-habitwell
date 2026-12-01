
<?php
session_start();

header('Content-Type: application/json');

require_once __DIR__ . '/../config/database.php';

// Memastikan admin sudah login
if (
    !isset($_SESSION['admin_id']) ||
    $_SESSION['admin_role'] !== 'admin'
) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'message' => 'Akses ditolak. Silakan login kembali.'
    ]);
    exit;
}

// Memastikan request menggunakan POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Metode request tidak diizinkan.'
    ]);
    exit;
}

// Mengambil ID Habit
$id = (int)($_POST['id_kebiasaan'] ?? 0);

if ($id <= 0) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'ID Habit tidak valid.'
    ]);
    exit;
}

// Menghapus Habit
$stmt = mysqli_prepare(
    $conn,
    "DELETE FROM kebiasaan WHERE id_kebiasaan = ?"
);

mysqli_stmt_bind_param($stmt, "i", $id);

if (mysqli_stmt_execute($stmt)) {
    if (mysqli_stmt_affected_rows($stmt) > 0) {
        echo json_encode([
            'success' => true,
            'message' => 'Habit berhasil dihapus!'
        ]);
    } else {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'message' => 'Data Habit tidak ditemukan.'
        ]);
    }
} else {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Gagal menghapus Habit.'
    ]);
}

mysqli_stmt_close($stmt);
?>
