
<?php
session_start();

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';

// Memastikan hanya Admin yang dapat mengakses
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

// Mengambil kategori beserta jumlah kebiasaan yang terhubung
$query = "
    SELECT
        k.id_kategori,
        k.nama_kategori,
        k.slug,
        k.ikon_kategori,
        k.warna_kategori,
        k.status,
        k.deskripsi,
        COUNT(h.id_kebiasaan) AS habits
    FROM kategori k
    LEFT JOIN kebiasaan h
        ON k.id_kategori = h.id_kategori
    GROUP BY
        k.id_kategori,
        k.nama_kategori,
        k.slug,
        k.ikon_kategori,
        k.warna_kategori,
        k.status,
        k.deskripsi
    ORDER BY k.id_kategori ASC
";

$result = mysqli_query($conn, $query);

if (!$result) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal mengambil data kategori: ' . mysqli_error($conn)
    ]);

    exit;
}

$categories = [];

while ($row = mysqli_fetch_assoc($result)) {
    $categories[] = $row;
}

echo json_encode([
    'success' => true,
    'categories' => $categories
]);

?>
