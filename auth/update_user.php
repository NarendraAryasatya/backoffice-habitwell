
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

// Ambil data formulir
$id = (int)($_POST['id_pengguna'] ?? 0);
$nama = trim($_POST['nama_lengkap'] ?? '');
$email = trim($_POST['email'] ?? '');
$status = $_POST['status'] ?? '';

// Validasi
if ($id <= 0 || $nama === '' || $email === '') {
    echo json_encode([
        'success' => false,
        'message' => 'Data wajib diisi.'
    ]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode([
        'success' => false,
        'message' => 'Format email tidak valid.'
    ]);
    exit;
}

if (!in_array($status, ['Aktif', 'Nonaktif'], true)) {
    echo json_encode([
        'success' => false,
        'message' => 'Status tidak valid.'
    ]);
    exit;
}

// Pastikan akun yang diubah adalah User
$check = mysqli_prepare(
    $conn,
    "SELECT id_pengguna FROM pengguna
     WHERE id_pengguna = ? AND role = 'user'"
);
mysqli_stmt_bind_param($check, "i", $id);
mysqli_stmt_execute($check);
$found = mysqli_stmt_get_result($check);

if (mysqli_num_rows($found) === 0) {
    echo json_encode([
        'success' => false,
        'message' => 'Pengguna tidak ditemukan.'
    ]);
    exit;
}
mysqli_stmt_close($check);

// Periksa email duplikat
$check = mysqli_prepare(
    $conn,
    "SELECT id_pengguna FROM pengguna
     WHERE email = ? AND id_pengguna != ?"
);
mysqli_stmt_bind_param($check, "si", $email, $id);
mysqli_stmt_execute($check);
$duplicate = mysqli_stmt_get_result($check);

if (mysqli_num_rows($duplicate) > 0) {
    echo json_encode([
        'success' => false,
        'message' => 'Email sudah digunakan akun lain.'
    ]);
    exit;
}
mysqli_stmt_close($check);

// Update data pengguna
$query = "UPDATE pengguna
          SET nama_lengkap = ?, email = ?, status = ?
          WHERE id_pengguna = ? AND role = 'user'";

$stmt = mysqli_prepare($conn, $query);
mysqli_stmt_bind_param(
    $stmt,
    "sssi",
    $nama,
    $email,
    $status,
    $id
);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode([
        'success' => true,
        'message' => 'Data pengguna berhasil diperbarui.'
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Gagal memperbarui data pengguna.'
    ]);
}

mysqli_stmt_close($stmt);
?>
