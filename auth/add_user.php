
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
$nama = trim($_POST['nama_lengkap'] ?? '');
$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';
$status = $_POST['status'] ?? 'Aktif';

// Validasi
if ($nama === '' || $email === '' || $password === '') {
    echo json_encode([
        'success' => false,
        'message' => 'Semua kolom wajib diisi.'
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

if (strlen($password) < 8) {
    echo json_encode([
        'success' => false,
        'message' => 'Password minimal 8 karakter.'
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

// Periksa email duplikat
$check = mysqli_prepare(
    $conn,
    "SELECT id_pengguna FROM pengguna WHERE email = ? LIMIT 1"
);

mysqli_stmt_bind_param($check, "s", $email);
mysqli_stmt_execute($check);

$existing = mysqli_stmt_get_result($check);

if (mysqli_num_rows($existing) > 0) {
    echo json_encode([
        'success' => false,
        'message' => 'Email sudah terdaftar.'
    ]);
    mysqli_stmt_close($check);
    exit;
}

mysqli_stmt_close($check);

// Simpan password dalam bentuk hash
$hash = password_hash($password, PASSWORD_DEFAULT);

$query = "INSERT INTO pengguna
          (nama_lengkap, email, kata_sandi, role, status, tanggal_bergabung)
          VALUES (?, ?, ?, 'user', ?, CURDATE())";

$stmt = mysqli_prepare($conn, $query);

mysqli_stmt_bind_param(
    $stmt,
    "ssss",
    $nama,
    $email,
    $hash,
    $status
);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode([
        'success' => true,
        'message' => 'Pengguna berhasil ditambahkan.'
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Gagal menambahkan pengguna.'
    ]);
}

mysqli_stmt_close($stmt);
?>
