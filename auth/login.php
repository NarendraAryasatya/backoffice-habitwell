
<?php
session_start();

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Metode tidak diizinkan.'
    ]);
    exit;
}

$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

if ($email === '' || $password === '') {
    echo json_encode([
        'success' => false,
        'message' => 'Email dan password wajib diisi.'
    ]);
    exit;
}

$query = "SELECT id_pengguna, nama_lengkap, email, kata_sandi, role
          FROM pengguna
          WHERE email = ? AND role = 'admin'
          LIMIT 1";

$stmt = mysqli_prepare($conn, $query);
mysqli_stmt_bind_param($stmt, "s", $email);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);
$admin = mysqli_fetch_assoc($result);

if ($admin && password_verify($password, $admin['kata_sandi'])) {

    session_regenerate_id(true);

    $_SESSION['admin_id'] = $admin['id_pengguna'];
    $_SESSION['admin_name'] = $admin['nama_lengkap'];
    $_SESSION['admin_email'] = $admin['email'];
    $_SESSION['admin_role'] = $admin['role'];

    echo json_encode([
        'success' => true,
        'admin' => [
            'id' => $admin['id_pengguna'],
            'name' => $admin['nama_lengkap'],
            'email' => $admin['email'],
            'role' => $admin['role']
        ]
    ]);

} else {
    echo json_encode([
        'success' => false,
        'message' => 'Email atau kata sandi salah.'
    ]);
}

mysqli_stmt_close($stmt);
?>
