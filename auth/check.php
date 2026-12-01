
<?php
session_start();

header('Content-Type: application/json; charset=utf-8');

if (
    isset($_SESSION['admin_id']) &&
    isset($_SESSION['admin_role']) &&
    $_SESSION['admin_role'] === 'admin'
) {
    echo json_encode([
        'success' => true,
        'admin' => [
            'id' => $_SESSION['admin_id'],
            'name' => $_SESSION['admin_name'],
            'email' => $_SESSION['admin_email'],
            'role' => $_SESSION['admin_role']
        ]
    ]);
} else {
    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'Sesi administrator tidak ditemukan.'
    ]);
}
