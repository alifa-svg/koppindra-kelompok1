-- ============================================================
-- schema.sql — Basis data Sistem Stock Opname Digital KOPPINDRA
-- MySQL 8.x — dibuat dari ERD BAB III laporan (Gambar 3.1)
-- Catatan: versi demo (HTML/JS) memakai localStorage browser;
-- skrip ini adalah rancangan basis data untuk versi produksi.
-- ============================================================

CREATE DATABASE IF NOT EXISTS so_koppindra
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE so_koppindra;

-- 1) pengguna -------------------------------------------------
CREATE TABLE pengguna (
  id_pengguna     INT AUTO_INCREMENT PRIMARY KEY,
  nama            VARCHAR(100) NOT NULL,
  username        VARCHAR(50)  NOT NULL UNIQUE,
  kata_sandi_hash VARCHAR(255) NOT NULL,            -- simpan hash (mis. bcrypt), bukan teks asli
  peran           ENUM('petugas','kepala','admin') NOT NULL,
  status_aktif    TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

-- 2) rak ------------------------------------------------------
CREATE TABLE rak (
  id_rak   INT AUTO_INCREMENT PRIMARY KEY,
  kode_rak VARCHAR(10) NOT NULL UNIQUE,
  kategori VARCHAR(30) NOT NULL,
  lokasi   VARCHAR(50) NULL
) ENGINE=InnoDB;

-- 3) barang ---------------------------------------------------
CREATE TABLE barang (
  id_barang   INT AUTO_INCREMENT PRIMARY KEY,
  kode_barang VARCHAR(10)  NOT NULL UNIQUE,          -- contoh: BK-001
  barcode     VARCHAR(20)  NULL,
  nama_barang VARCHAR(100) NOT NULL,
  kategori    VARCHAR(30)  NOT NULL,
  satuan      VARCHAR(10)  NOT NULL,
  harga       DECIMAL(12,2) NOT NULL DEFAULT 0,
  stok_sistem INT NOT NULL DEFAULT 0,                -- hasil sinkronisasi aplikasi penjualan
  id_rak      INT NOT NULL,
  CONSTRAINT fk_barang_rak FOREIGN KEY (id_rak) REFERENCES rak(id_rak)
) ENGINE=InnoDB;

-- 4) jadwal_so ------------------------------------------------
CREATE TABLE jadwal_so (
  id_so      INT AUTO_INCREMENT PRIMARY KEY,
  kode_so    VARCHAR(15) NOT NULL UNIQUE,            -- contoh: SO-2026-12
  tanggal    DATE NOT NULL,
  jenis_so   VARCHAR(15) NOT NULL,                   -- SO bulanan / SO khusus
  jam_mulai  TIME NULL,
  status     ENUM('terjadwal','berjalan','menunggu','disetujui') NOT NULL DEFAULT 'terjadwal',
  id_pembuat INT NOT NULL,                           -- Kepala Operasional
  CONSTRAINT fk_so_pembuat FOREIGN KEY (id_pembuat) REFERENCES pengguna(id_pengguna)
) ENGINE=InnoDB;

-- 5) penugasan_rak --------------------------------------------
CREATE TABLE penugasan_rak (
  id_penugasan INT AUTO_INCREMENT PRIMARY KEY,
  id_so        INT NOT NULL,
  id_rak       INT NOT NULL,
  id_petugas   INT NOT NULL,
  status_kirim ENUM('belum','terkirim') NOT NULL DEFAULT 'belum',
  waktu_kirim  DATETIME NULL,
  CONSTRAINT fk_tugas_so      FOREIGN KEY (id_so)      REFERENCES jadwal_so(id_so),
  CONSTRAINT fk_tugas_rak     FOREIGN KEY (id_rak)     REFERENCES rak(id_rak),
  CONSTRAINT fk_tugas_petugas FOREIGN KEY (id_petugas) REFERENCES pengguna(id_pengguna),
  UNIQUE KEY uq_so_rak (id_so, id_rak)
) ENGINE=InnoDB;

-- 6) hasil_hitung ---------------------------------------------
CREATE TABLE hasil_hitung (
  id_hitung     INT AUTO_INCREMENT PRIMARY KEY,
  id_penugasan  INT NOT NULL,
  id_barang     INT NOT NULL,
  stok_sistem   INT NOT NULL,                        -- salinan stok saat rak mulai dihitung
  stok_fisik    INT NOT NULL,
  selisih       INT GENERATED ALWAYS AS (stok_fisik - stok_sistem) STORED,
  nilai_selisih DECIMAL(12,2) NOT NULL DEFAULT 0,    -- selisih x harga, diisi aplikasi
  alasan_selisih ENUM('Rusak','Hilang','Salah catat') NULL,  -- wajib bila selisih <> 0 (divalidasi aplikasi)
  catatan       VARCHAR(255) NULL,
  waktu_hitung  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_hitung_tugas  FOREIGN KEY (id_penugasan) REFERENCES penugasan_rak(id_penugasan),
  CONSTRAINT fk_hitung_barang FOREIGN KEY (id_barang)    REFERENCES barang(id_barang),
  UNIQUE KEY uq_tugas_barang (id_penugasan, id_barang)
) ENGINE=InnoDB;

-- 7) persetujuan ----------------------------------------------
CREATE TABLE persetujuan (
  id_persetujuan  INT AUTO_INCREMENT PRIMARY KEY,
  id_so           INT NOT NULL,
  id_kepala       INT NOT NULL,
  keputusan       ENUM('disetujui','hitung_ulang') NOT NULL,
  catatan         VARCHAR(255) NULL,
  waktu_keputusan DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_setuju_so     FOREIGN KEY (id_so)     REFERENCES jadwal_so(id_so),
  CONSTRAINT fk_setuju_kepala FOREIGN KEY (id_kepala) REFERENCES pengguna(id_pengguna)
) ENGINE=InnoDB;

-- 8) penyesuaian_stok (jejak audit) ---------------------------
CREATE TABLE penyesuaian_stok (
  id_penyesuaian    INT AUTO_INCREMENT PRIMARY KEY,
  id_hitung         INT NOT NULL,
  stok_lama         INT NOT NULL,
  stok_baru         INT NOT NULL,
  waktu_penyesuaian DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status_sinkron    ENUM('belum','terkirim') NOT NULL DEFAULT 'belum',  -- sinkron balik ke aplikasi penjualan
  CONSTRAINT fk_penyesuaian_hitung FOREIGN KEY (id_hitung) REFERENCES hasil_hitung(id_hitung)
) ENGINE=InnoDB;

-- ============================================================
-- Contoh data awal (ILUSTRASI — bukan data asli koperasi)
-- Kata sandi contoh '123456' WAJIB diganti dan di-hash pada produksi.
-- ============================================================
INSERT INTO pengguna (nama, username, kata_sandi_hash, peran) VALUES
  ('Dina Purnamawati', 'dina',  '<GANTI_DENGAN_HASH>', 'kepala'),
  ('Rina',             'rina',  '<GANTI_DENGAN_HASH>', 'petugas'),
  ('Budi',             'budi',  '<GANTI_DENGAN_HASH>', 'petugas'),
  ('Sari',             'sari',  '<GANTI_DENGAN_HASH>', 'petugas'),
  ('Andi',             'andi',  '<GANTI_DENGAN_HASH>', 'petugas'),
  ('Admin Koperasi',   'admin', '<GANTI_DENGAN_HASH>', 'admin');

INSERT INTO rak (kode_rak, kategori) VALUES
  ('A1','Buku'), ('A2','Buku'), ('B1','ATK'), ('B2','ATK'),
  ('C1','Makanan & Minuman'), ('C2','Makanan & Minuman'),
  ('D1','Sembako'), ('E1','Kebutuhan Harian');

INSERT INTO barang (kode_barang, barcode, nama_barang, kategori, satuan, harga, stok_sistem, id_rak) VALUES
  ('BK-001','BK-001','Buku Pengantar Akuntansi','Buku','pcs',85000,23,(SELECT id_rak FROM rak WHERE kode_rak='A1')),
  ('BK-002','BK-002','Buku Statistika Dasar','Buku','pcs',75000,16,(SELECT id_rak FROM rak WHERE kode_rak='A1')),
  ('BK-003','BK-003','Buku Bahasa Indonesia Akademik','Buku','pcs',65000,30,(SELECT id_rak FROM rak WHERE kode_rak='A1'));
-- (27 barang lainnya menyusul dengan pola yang sama — lihat js/data.js)
