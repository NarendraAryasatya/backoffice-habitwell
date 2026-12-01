-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 01 Des 2026 pada 15.18
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `backoffice_habitwell`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `catatan_kebiasaan`
--

CREATE TABLE `catatan_kebiasaan` (
  `id_catatan` int(11) NOT NULL,
  `id_kebiasaan` int(11) NOT NULL,
  `tanggal_catatan` date NOT NULL,
  `waktu_catatan` time DEFAULT NULL,
  `jumlah_tercapai` int(11) DEFAULT NULL,
  `status_selesai` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `catatan_kebiasaan`
--

INSERT INTO `catatan_kebiasaan` (`id_catatan`, `id_kebiasaan`, `tanggal_catatan`, `waktu_catatan`, `jumlah_tercapai`, `status_selesai`) VALUES
(1, 1, '2026-11-30', '21:29:21', 0, 0);

-- --------------------------------------------------------

--
-- Struktur dari tabel `kategori`
--

CREATE TABLE `kategori` (
  `id_kategori` int(11) NOT NULL,
  `nama_kategori` varchar(50) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `ikon_kategori` varchar(50) DEFAULT NULL,
  `warna_kategori` varchar(7) DEFAULT NULL,
  `status` enum('Aktif','Nonaktif') NOT NULL DEFAULT 'Aktif',
  `deskripsi` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `kategori`
--

INSERT INTO `kategori` (`id_kategori`, `nama_kategori`, `slug`, `ikon_kategori`, `warna_kategori`, `status`, `deskripsi`) VALUES
(1, 'Hidrasi & Nutrisi', 'hydration-nutrition', 'droplet', NULL, 'Aktif', 'Membantu melacak asupan cairan, konsumsi buah, sayur, serta pola makan seimbang setiap hari.'),
(2, 'Olahraga & Kebugaran', 'sports-fitness', 'dumbbell', NULL, 'Aktif', 'Aktivitas kardio, latihan kekuatan, peregangan otot, dan mobilitas tubuh harian.'),
(3, 'Mindfulness & Meditasi', 'mindfulness-meditation', 'flower-2', NULL, 'Aktif', 'Kesehatan mental, pernapasan sadar, refleksi diri teratur, dan jurnal syukur harian.'),
(4, 'Literasi & Produktivitas', 'literacy-productivity', 'book-open', NULL, 'Aktif', 'Membaca buku non-fiksi, fokus kerja terstruktur, pembelajaran keterampilan baru.'),
(5, 'Kualitas Tidur', 'sleep-quality', 'moon', NULL, 'Aktif', 'Menjaga ritme sirkadian tubuh, ritual malam bebas layar gadget, dan waktu tidur teratur.'),
(6, 'Kesehatan Finansial', 'financial-health', 'wallet', NULL, 'Nonaktif', 'Pencatatan pengeluaran harian dan menyisihkan tabungan darurat secara disiplin bulanan.'),
(7, 'Sosial & Komunitas', 'social-empathy', 'users', NULL, 'Nonaktif', 'Menghubungkan keluarga tercinta, keterlibatan sukarelawan, dan memberikan apresiasi sosial.');

-- --------------------------------------------------------

--
-- Struktur dari tabel `kebiasaan`
--

CREATE TABLE `kebiasaan` (
  `id_kebiasaan` int(11) NOT NULL,
  `id_pengguna` int(11) NOT NULL,
  `id_kategori` int(11) NOT NULL,
  `nama_kebiasaan` varchar(100) NOT NULL,
  `deskripsi` text DEFAULT NULL,
  `ikon_kebiasaan` varchar(50) DEFAULT NULL,
  `target_harian` int(11) NOT NULL,
  `satuan_target` varchar(30) DEFAULT NULL,
  `frekuensi` varchar(20) DEFAULT NULL,
  `hari_aktif` varchar(100) DEFAULT NULL,
  `status_aktif` tinyint(1) DEFAULT 1,
  `tanggal_dibuat` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `kebiasaan`
--

INSERT INTO `kebiasaan` (`id_kebiasaan`, `id_pengguna`, `id_kategori`, `nama_kebiasaan`, `deskripsi`, `ikon_kebiasaan`, `target_harian`, `satuan_target`, `frekuensi`, `hari_aktif`, `status_aktif`, `tanggal_dibuat`) VALUES
(1, 7, 2, 'Lari Pagi', 'Aktivitas lari pagi', '', 30, 'Minutes', 'Harian', 'Senin, Selasa, Rabu, Kamis, Jumat, Sabtu, Minggu', 1, '2026-11-30');

-- --------------------------------------------------------

--
-- Struktur dari tabel `pencapaian`
--

CREATE TABLE `pencapaian` (
  `id_pencapaian` int(11) NOT NULL,
  `nama_pencapaian` varchar(50) NOT NULL,
  `deskripsi` varchar(255) DEFAULT NULL,
  `kategori_pencapaian` varchar(30) DEFAULT NULL,
  `target_pencapaian` int(11) DEFAULT NULL,
  `ikon_pencapaian` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `pencapaian_pengguna`
--

CREATE TABLE `pencapaian_pengguna` (
  `id_pencapaian_pengguna` int(11) NOT NULL,
  `id_pengguna` int(11) NOT NULL,
  `id_pencapaian` int(11) NOT NULL,
  `progres` int(11) DEFAULT 0,
  `status_terbuka` tinyint(1) DEFAULT 0,
  `tanggal_diperoleh` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `pengaturan_pengguna`
--

CREATE TABLE `pengaturan_pengguna` (
  `id_pengaturan` int(11) NOT NULL,
  `id_pengguna` int(11) NOT NULL,
  `tema_tampilan` varchar(30) DEFAULT NULL,
  `notifikasi_aktif` tinyint(1) DEFAULT 1,
  `suara_notifikasi` tinyint(1) DEFAULT 1,
  `getaran_aktif` tinyint(1) DEFAULT 1,
  `nudge_lembut_aktif` tinyint(1) DEFAULT 1,
  `jam_senyap_aktif` tinyint(1) DEFAULT 0,
  `waktu_mulai_senyap` time DEFAULT NULL,
  `waktu_selesai_senyap` time DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `pengguna`
--

CREATE TABLE `pengguna` (
  `id_pengguna` int(11) NOT NULL,
  `nama_lengkap` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `kata_sandi` varchar(255) NOT NULL,
  `foto_profil` varchar(255) DEFAULT NULL,
  `role` enum('user','admin') NOT NULL DEFAULT 'user',
  `status` enum('Aktif','Nonaktif') NOT NULL DEFAULT 'Aktif',
  `tanggal_bergabung` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `pengguna`
--

INSERT INTO `pengguna` (`id_pengguna`, `nama_lengkap`, `email`, `kata_sandi`, `foto_profil`, `role`, `status`, `tanggal_bergabung`) VALUES
(1, 'HabitWell Administrator', 'admin@habitwell.id', '$2y$10$e3kZGrAFZ9tnqQN1vosfR.F9rirvVyaIICEt0lCGeZUVBun1i4/2C', NULL, 'admin', 'Aktif', '2026-11-30'),
(2, 'Andi Pratama', 'andi@gmail.com', 'contoh_hash_andi', NULL, 'user', 'Aktif', '2026-11-30'),
(3, 'Budi Santoso', 'budi@gmail.com', 'contoh_hash_budi', NULL, 'user', 'Aktif', '2026-11-30'),
(4, 'Citra Amelia', 'citra@gmail.com', 'contoh_hash_citra', NULL, 'user', 'Aktif', '2026-11-30'),
(5, 'Dinda Putri', 'dinda@gmail.com', 'contoh_hash_dinda', NULL, 'user', 'Nonaktif', '2026-11-30'),
(6, 'Eka Saputra', 'eka@gmail.com', 'contoh_hash_eka', NULL, 'user', 'Aktif', '2026-11-30'),
(7, 'Ataya Fathan Permana', 'fathan@gmail.com', '$2y$10$GhWXlHZYj2T3gvWcE1v7KuAVN4eSK8g2vDpiT/HSnUcL7bGT6YIga', NULL, 'user', 'Aktif', '2026-11-30');

-- --------------------------------------------------------

--
-- Struktur dari tabel `pengingat`
--

CREATE TABLE `pengingat` (
  `id_pengingat` int(11) NOT NULL,
  `id_kebiasaan` int(11) NOT NULL,
  `waktu_pengingat` time NOT NULL,
  `hari_pengulangan` varchar(30) DEFAULT NULL,
  `jenis_suara` varchar(50) DEFAULT NULL,
  `getaran_aktif` tinyint(1) DEFAULT 1,
  `status_aktif` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `catatan_kebiasaan`
--
ALTER TABLE `catatan_kebiasaan`
  ADD PRIMARY KEY (`id_catatan`),
  ADD KEY `fk_catatan_kebiasaan` (`id_kebiasaan`);

--
-- Indeks untuk tabel `kategori`
--
ALTER TABLE `kategori`
  ADD PRIMARY KEY (`id_kategori`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indeks untuk tabel `kebiasaan`
--
ALTER TABLE `kebiasaan`
  ADD PRIMARY KEY (`id_kebiasaan`),
  ADD KEY `fk_kebiasaan_kategori` (`id_kategori`),
  ADD KEY `fk_kebiasaan_pengguna_baru` (`id_pengguna`);

--
-- Indeks untuk tabel `pencapaian`
--
ALTER TABLE `pencapaian`
  ADD PRIMARY KEY (`id_pencapaian`);

--
-- Indeks untuk tabel `pencapaian_pengguna`
--
ALTER TABLE `pencapaian_pengguna`
  ADD PRIMARY KEY (`id_pencapaian_pengguna`),
  ADD KEY `fk_pengguna_pencapaian` (`id_pencapaian`),
  ADD KEY `fk_pencapaian_pengguna_baru` (`id_pengguna`);

--
-- Indeks untuk tabel `pengaturan_pengguna`
--
ALTER TABLE `pengaturan_pengguna`
  ADD PRIMARY KEY (`id_pengaturan`),
  ADD UNIQUE KEY `id_pengguna` (`id_pengguna`);

--
-- Indeks untuk tabel `pengguna`
--
ALTER TABLE `pengguna`
  ADD PRIMARY KEY (`id_pengguna`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indeks untuk tabel `pengingat`
--
ALTER TABLE `pengingat`
  ADD PRIMARY KEY (`id_pengingat`),
  ADD KEY `fk_pengingat_kebiasaan` (`id_kebiasaan`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `catatan_kebiasaan`
--
ALTER TABLE `catatan_kebiasaan`
  MODIFY `id_catatan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `kategori`
--
ALTER TABLE `kategori`
  MODIFY `id_kategori` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT untuk tabel `kebiasaan`
--
ALTER TABLE `kebiasaan`
  MODIFY `id_kebiasaan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `pencapaian`
--
ALTER TABLE `pencapaian`
  MODIFY `id_pencapaian` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `pencapaian_pengguna`
--
ALTER TABLE `pencapaian_pengguna`
  MODIFY `id_pencapaian_pengguna` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `pengaturan_pengguna`
--
ALTER TABLE `pengaturan_pengguna`
  MODIFY `id_pengaturan` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `pengguna`
--
ALTER TABLE `pengguna`
  MODIFY `id_pengguna` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT untuk tabel `pengingat`
--
ALTER TABLE `pengingat`
  MODIFY `id_pengingat` int(11) NOT NULL AUTO_INCREMENT;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `catatan_kebiasaan`
--
ALTER TABLE `catatan_kebiasaan`
  ADD CONSTRAINT `fk_catatan_kebiasaan` FOREIGN KEY (`id_kebiasaan`) REFERENCES `kebiasaan` (`id_kebiasaan`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `kebiasaan`
--
ALTER TABLE `kebiasaan`
  ADD CONSTRAINT `fk_kebiasaan_kategori` FOREIGN KEY (`id_kategori`) REFERENCES `kategori` (`id_kategori`),
  ADD CONSTRAINT `fk_kebiasaan_pengguna_baru` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `pencapaian_pengguna`
--
ALTER TABLE `pencapaian_pengguna`
  ADD CONSTRAINT `fk_pencapaian_pengguna_baru` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_pengguna_pencapaian` FOREIGN KEY (`id_pencapaian`) REFERENCES `pencapaian` (`id_pencapaian`);

--
-- Ketidakleluasaan untuk tabel `pengaturan_pengguna`
--
ALTER TABLE `pengaturan_pengguna`
  ADD CONSTRAINT `fk_pengaturan_pengguna_baru` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `pengingat`
--
ALTER TABLE `pengingat`
  ADD CONSTRAINT `fk_pengingat_kebiasaan` FOREIGN KEY (`id_kebiasaan`) REFERENCES `kebiasaan` (`id_kebiasaan`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
