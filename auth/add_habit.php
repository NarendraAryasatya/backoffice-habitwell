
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
$userId = (int)($_POST['id_pengguna'] ?? 0);
$categoryId = (int)($_POST['id_kategori'] ?? 0);
$name = trim($_POST['nama_kebiasaan'] ?? '');
$description = trim($_POST['deskripsi'] ?? '');
$icon = trim($_POST['ikon_kebiasaan'] ?? '');
$target = (int)($_POST['target_harian'] ?? 0);
$unit = trim($_POST['satuan_target'] ?? '');
$frequency = trim($_POST['frekuensi'] ?? '');
$activeDays = trim($_POST['hari_aktif'] ?? 'Setiap hari');
$status = isset($_POST['status_aktif'])
    ? (int)$_POST['status_aktif']
    : 1;

// Validasi data
if (
    $userId <= 0 ||
    $categoryId <= 0 ||
    $name === '' ||
    $target <= 0 ||
    $unit === '' ||
    $frequency === ''
) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'message' => 'Mohon lengkapi seluruh data wajib.'
    ]);
    exit;
}

if (!in_array($status, [0, 1], true)) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'message' => 'Status kebiasaan tidak valid.'
    ]);
    exit;
}

// Memeriksa pengguna
$userCheck = mysqli_prepare(
    $conn,
    "SELECT id_pengguna FROM pengguna WHERE id_pengguna = ? AND role = 'user'"
);

mysqli_stmt_bind_param($userCheck, "i", $userId);
mysqli_stmt_execute($userCheck);

if (mysqli_stmt_get_result($userCheck)->num_rows === 0) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'message' => 'Pengguna tidak ditemukan.'
    ]);
    exit;
}

// Memeriksa kategori aktif
$categoryCheck = mysqli_prepare(
    $conn,
    "SELECT id_kategori FROM kategori WHERE id_kategori = ? AND status = 'Aktif'"
);

mysqli_stmt_bind_param($categoryCheck, "i", $categoryId);
mysqli_stmt_execute($categoryCheck);

if (mysqli_stmt_get_result($categoryCheck)->num_rows === 0) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'message' => 'Kategori tidak ditemukan atau tidak aktif.'
    ]);
    exit;
}

// Menyimpan kebiasaan
$query = mysqli_prepare(
    $conn,
    "INSERT INTO kebiasaan (
        id_pengguna,
        id_kategori,
        nama_kebiasaan,
        deskripsi,
        ikon_kebiasaan,
        target_harian,
        satuan_target,
        frekuensi,
        hari_aktif,
        status_aktif,
        tanggal_dibuat
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE())"
);

mysqli_stmt_bind_param(
    $query,
    "iisssisssi",
    $userId,
    $categoryId,
    $name,
    $description,
    $icon,
    $target,
    $unit,
    $frequency,
    $activeDays,
    $status
);

if (mysqli_stmt_execute($query)) {
    echo json_encode([
        'success' => true,
        'message' => 'Kebiasaan berhasil ditambahkan.'
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Gagal menambahkan kebiasaan.'
    ]);
}
?>
