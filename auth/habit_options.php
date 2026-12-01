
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

// Mengambil daftar pengguna
$userQuery = "
    SELECT id_pengguna, nama_lengkap
    FROM pengguna
    WHERE role = 'user'
    ORDER BY nama_lengkap ASC
";

$userResult = mysqli_query($conn, $userQuery);

if (!$userResult) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Gagal mengambil data pengguna.'
    ]);
    exit;
}

$users = [];

while ($row = mysqli_fetch_assoc($userResult)) {
    $users[] = $row;
}

// Mengambil daftar kategori aktif
$categoryQuery = "
    SELECT id_kategori, nama_kategori
    FROM kategori
    WHERE status = 'Aktif'
    ORDER BY nama_kategori ASC
";

$categoryResult = mysqli_query($conn, $categoryQuery);

if (!$categoryResult) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Gagal mengambil data kategori.'
    ]);
    exit;
}

$categories = [];

while ($row = mysqli_fetch_assoc($categoryResult)) {
    $categories[] = $row;
}

echo json_encode([
    'success' => true,
    'users' => $users,
    'categories' => $categories
]);
?>
