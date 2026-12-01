# HabitWell Admin Dashboard

## Deskripsi Proyek

HabitWell Admin Dashboard merupakan aplikasi Backoffice berbasis web yang dikembangkan untuk mengelola data aplikasi HabitWell (Health & Wellness).

Aplikasi ini membantu administrator mengelola data pengguna, kategori kebiasaan, kebiasaan, dan data lainnya melalui fitur CRUD (Create, Read, Update, Delete).

## Teknologi yang Digunakan

- PHP Native
- MySQL
- HTML
- CSS
- JavaScript
- XAMPP
- Visual Studio Code

## Anggota Kelompok dan Pembagian Tugas

| No. | Nama Anggota | Peran / Tanggung Jawab |
|---|---|---|
| 1 | Ardafa Setyo Pratama         | Backend |
| 2 | Hafizh Khairul Aziz          | Project Manager |
| 3 | Narendra Aryasatya Mahardika | UI/UX |
| 4 | Rafa Samaradhitya Budiharto  | Frontend |
| 5 | Raiyan Danish Aufa           | UI/UX / Frontend |

## Fitur Aplikasi

- Login Administrator
- Dashboard Admin
- Manajemen Pengguna
- Monitoring Kebiasaan
- Manajemen Kategori
- Tambah, tampil, ubah, dan hapus data (CRUD)
- Validasi data
- Konfirmasi sebelum menghapus data
- Relasi antartabel menggunakan Foreign Key

## Persyaratan Instalasi

- XAMPP
- PHP 8.2 atau versi yang kompatibel
- MySQL
- Web browser
- Visual Studio Code (opsional, untuk mengedit source code)

## Cara Instalasi dan Menjalankan Aplikasi

1. Clone atau download repository HabitWell Admin Dashboard.
2. Pindahkan folder proyek ke direktori `htdocs` milik XAMPP.
3. Jalankan Apache dan MySQL melalui XAMPP Control Panel.
4. Buka phpMyAdmin melalui `http://localhost/phpmyadmin`.
5. Buat database dengan nama `backoffice_habitwell`.
6. Import file database SQL yang disediakan dalam repository.
7. Periksa konfigurasi database pada file `config/database.php`.
8. Sesuaikan host, username, password, dan nama database jika diperlukan.
9. Buka aplikasi melalui browser:

   `http://localhost/habitwell_admin/habitwell_admin/`

10. Login menggunakan akun administrator yang sudah terdaftar di database.

    **Email Administrator:** admin@habitwell.id

    **Password:** Gunakan password akun administrator yang telah disiapkan oleh kelompok.

## Penyimpanan Data

Aplikasi menggunakan MySQL sebagai database untuk menyimpan data pengguna, kategori, kebiasaan, dan data pendukung lainnya.

## Repository

Source code proyek HabitWell Admin Dashboard dikelola melalui GitHub.