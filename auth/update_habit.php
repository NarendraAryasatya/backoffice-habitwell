
<?php
session_start();

header('Content-Type: application/json');

require_once __DIR__ . '/../config/database.php';

// Pastikan admin sudah login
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

// Pastikan metode yang digunakan POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Metode request tidak diizinkan.'
    ]);
    exit;
}

// Ambil data formulir
$id = (int)($_POST['id_kebiasaan'] ?? 0);
$userId = (int)($_POST['id_pengguna'] ?? 0);
$categoryId = (int)($_POST['id_kategori'] ?? 0);
$name = trim($_POST['nama_kebiasaan'] ?? '');
$description = trim($_POST['deskripsi'] ?? '');
$target = (int)($_POST['target_harian'] ?? 0);
$unit = trim($_POST['satuan_target'] ?? '');
$frequency = trim($_POST['frekuensi'] ?? '');
$days = trim($_POST['hari_aktif'] ?? '');
$status = $_POST['status_aktif'] ?? '1';

// Validasi
if (
    $id <= 0 ||
    $userId <= 0 ||
    $categoryId <= 0 ||
    $name === '' ||
    $target <= 0 ||
    $unit === '' ||
    !in_array($frequency, ['Harian', 'Mingguan'], true) ||
    !in_array($status, ['0', '1'], true)
) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Mohon lengkapi data Habit dengan benar.'
    ]);
    exit;
}

// Pastikan pengguna adalah akun User
$stmt = mysqli_prepare(
    $conn,
    "SELECT id_pengguna FROM pengguna
     WHERE id_pengguna = ? AND role = 'user'"
);
mysqli_stmt_bind_param($stmt, "i", $userId);
mysqli_stmt_execute($stmt);
$userResult = mysqli_stmt_get_result($stmt);

if (mysqli_num_rows($userResult) === 0) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Pengguna tidak ditemukan.'
    ]);
    exit;
}

// Pastikan kategori tersedia dan aktif
$stmt = mysqli_prepare(
    $conn,
    "SELECT id_kategori FROM kategori
     WHERE id_kategori = ? AND status = 'Aktif'"
);
mysqli_stmt_bind_param($stmt, "i", $categoryId);
mysqli_stmt_execute($stmt);
$categoryResult = mysqli_stmt_get_result($stmt);

if (mysqli_num_rows($categoryResult) === 0) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Kategori tidak ditemukan atau tidak aktif.'
    ]);
    exit;
}

// Update data Habit
$stmt = mysqli_prepare(
    $conn,
    "UPDATE kebiasaan
     SET id_pengguna = ?,
         id_kategori = ?,
         nama_kebiasaan = ?,
         deskripsi = ?,
         target_harian = ?,
         satuan_target = ?,
         frekuensi = ?,
         hari_aktif = ?,
         status_aktif = ?
     WHERE id_kebiasaan = ?"
);

mysqli_stmt_bind_param(
    $stmt,
    "iississsii",
    $userId,
    $categoryId,
    $name,
    $description,
    $target,
    $unit,
    $frequency,
    $days,
    $status,
    $id
);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode([
        'success' => true,
        'message' => 'Habit berhasil diperbarui!'
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Gagal memperbarui Habit.'
    ]);
}

mysqli_stmt_close($stmt);
?>
