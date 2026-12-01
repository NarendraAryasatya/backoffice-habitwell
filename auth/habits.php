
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


// Mengambil data Habit beserta statistik catatan aktivitas
$query = "
    SELECT
        k.id_kebiasaan,
        k.id_pengguna,
        k.id_kategori,
        k.nama_kebiasaan,
        k.deskripsi,
        k.ikon_kebiasaan,
        k.target_harian,
        k.satuan_target,
        k.frekuensi,
        k.hari_aktif,
        k.status_aktif,
        k.tanggal_dibuat,
        p.nama_lengkap,
        c.nama_kategori,

        COUNT(
            CASE
                WHEN ck.tanggal_catatan = CURDATE()
                THEN ck.id_catatan
            END
        ) AS total_catatan,

        COALESCE(
            SUM(
                CASE
                    WHEN ck.tanggal_catatan = CURDATE()
                    THEN ck.jumlah_tercapai
                    ELSE 0
                END
            ), 0
        ) AS total_tercapai,

        COALESCE(
            SUM(
                CASE
                    WHEN ck.tanggal_catatan = CURDATE()
                    AND ck.status_selesai = 1
                    THEN 1
                    ELSE 0
                END
            ), 0
        ) AS total_selesai

    FROM kebiasaan k

    INNER JOIN pengguna p
        ON k.id_pengguna = p.id_pengguna

    INNER JOIN kategori c
        ON k.id_kategori = c.id_kategori

    LEFT JOIN catatan_kebiasaan ck
        ON k.id_kebiasaan = ck.id_kebiasaan

    GROUP BY k.id_kebiasaan

    ORDER BY k.id_kebiasaan DESC
";


$result = mysqli_query($conn, $query);

if (!$result) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal mengambil data kebiasaan.'
    ]);

    exit;
}

$habits = [];

while ($row = mysqli_fetch_assoc($result)) {
    $habits[] = $row;
}

echo json_encode([
    'success' => true,
    'habits' => $habits
]);
?>
