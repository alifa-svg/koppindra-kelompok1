/* ============================================================
   DATA AWAL (SEED) — Sistem Stock Opname Digital KOPPINDRA
   Seluruh data di file ini adalah DATA ILUSTRASI untuk demo,
   bukan data asli koperasi.
   ============================================================ */

const SEED_USERS = [
  { username: 'dina',  pass: '123456', nama: 'Dina Purnamawati', peran: 'kepala',  label: 'Kepala Operasional' },
  { username: 'rina',  pass: '123456', nama: 'Rina',             peran: 'petugas', label: 'Petugas' },
  { username: 'budi',  pass: '123456', nama: 'Budi',             peran: 'petugas', label: 'Petugas' },
  { username: 'sari',  pass: '123456', nama: 'Sari',             peran: 'petugas', label: 'Petugas' },
  { username: 'andi',  pass: '123456', nama: 'Andi',             peran: 'petugas', label: 'Petugas' },
  { username: 'admin', pass: '123456', nama: 'Admin Koperasi',   peran: 'admin',   label: 'Admin' },
];

const SEED_RAK = [
  { kode: 'A1', kategori: 'Buku',                petugas: 'rina' },
  { kode: 'A2', kategori: 'Buku',                petugas: 'rina' },
  { kode: 'B1', kategori: 'ATK',                 petugas: 'budi' },
  { kode: 'B2', kategori: 'ATK',                 petugas: 'budi' },
  { kode: 'C1', kategori: 'Makanan & Minuman',   petugas: 'sari' },
  { kode: 'C2', kategori: 'Makanan & Minuman',   petugas: 'sari' },
  { kode: 'D1', kategori: 'Sembako',             petugas: 'andi' },
  { kode: 'E1', kategori: 'Kebutuhan Harian',    petugas: 'andi' },
];

/* hist = ada/tidaknya selisih pada 4 SO terakhir (Agu, Sep, Okt, Nov).
   stok = stok sistem saat ini (sudah disesuaikan hasil SO-2026-11).   */
const SEED_BARANG = [
  { kode: 'BK-001', nama: 'Buku Pengantar Akuntansi',           kategori: 'Buku',              rak: 'A1', satuan: 'pcs',    harga: 85000, stok: 23,  hist: [0, 1, 1, 1] },
  { kode: 'BK-002', nama: 'Buku Statistika Dasar',              kategori: 'Buku',              rak: 'A1', satuan: 'pcs',    harga: 75000, stok: 16,  hist: [0, 0, 1, 1] },
  { kode: 'BK-003', nama: 'Buku Bahasa Indonesia Akademik',     kategori: 'Buku',              rak: 'A1', satuan: 'pcs',    harga: 65000, stok: 30,  hist: [0, 0, 0, 0] },
  { kode: 'BK-004', nama: 'Buku Pengantar Teknologi Informasi', kategori: 'Buku',              rak: 'A2', satuan: 'pcs',    harga: 90000, stok: 20,  hist: [0, 0, 1, 0] },
  { kode: 'BK-005', nama: 'Buku Matematika Diskrit',            kategori: 'Buku',              rak: 'A2', satuan: 'pcs',    harga: 80000, stok: 11,  hist: [0, 1, 0, 1] },
  { kode: 'BK-006', nama: 'Buku Metodologi Penelitian',         kategori: 'Buku',              rak: 'A2', satuan: 'pcs',    harga: 95000, stok: 18,  hist: [0, 0, 0, 0] },
  { kode: 'BK-007', nama: 'Modul Praktikum Basis Data',         kategori: 'Buku',              rak: 'A2', satuan: 'pcs',    harga: 45000, stok: 37,  hist: [0, 1, 1, 1] },
  { kode: 'AT-001', nama: 'Pulpen Standard Hitam',              kategori: 'ATK',               rak: 'B1', satuan: 'pcs',    harga: 3000,  stok: 118, hist: [1, 1, 1, 1] },
  { kode: 'AT-002', nama: 'Pensil 2B',                          kategori: 'ATK',               rak: 'B1', satuan: 'pcs',    harga: 2500,  stok: 80,  hist: [0, 0, 1, 0] },
  { kode: 'AT-003', nama: 'Buku Tulis 38 Lembar',               kategori: 'ATK',               rak: 'B1', satuan: 'pcs',    harga: 4000,  stok: 146, hist: [0, 1, 1, 1] },
  { kode: 'AT-004', nama: 'Penghapus',                          kategori: 'ATK',               rak: 'B1', satuan: 'pcs',    harga: 2000,  stok: 60,  hist: [0, 0, 0, 0] },
  { kode: 'AT-005', nama: 'Map Plastik',                        kategori: 'ATK',               rak: 'B2', satuan: 'pcs',    harga: 2500,  stok: 70,  hist: [1, 0, 1, 0] },
  { kode: 'AT-006', nama: 'Kertas HVS A4 1 Rim',                kategori: 'ATK',               rak: 'B2', satuan: 'rim',    harga: 55000, stok: 25,  hist: [0, 0, 0, 0] },
  { kode: 'AT-007', nama: 'Stabilo',                            kategori: 'ATK',               rak: 'B2', satuan: 'pcs',    harga: 8000,  stok: 40,  hist: [0, 1, 0, 0] },
  { kode: 'AT-008', nama: 'Flashdisk 32 GB',                    kategori: 'ATK',               rak: 'B2', satuan: 'pcs',    harga: 75000, stok: 10,  hist: [0, 0, 0, 0] },
  { kode: 'MN-001', nama: 'Air Mineral 600 ml',                 kategori: 'Makanan & Minuman', rak: 'C1', satuan: 'botol',  harga: 4000,  stok: 48,  hist: [0, 0, 1, 0] },
  { kode: 'MN-002', nama: 'Teh Kotak 300 ml',                   kategori: 'Makanan & Minuman', rak: 'C1', satuan: 'kotak',  harga: 5000,  stok: 34,  hist: [0, 1, 0, 1] },
  { kode: 'MN-003', nama: 'Kopi Kaleng',                        kategori: 'Makanan & Minuman', rak: 'C1', satuan: 'kaleng', harga: 8000,  stok: 24,  hist: [0, 0, 0, 0] },
  { kode: 'MN-004', nama: 'Roti Isi Cokelat',                   kategori: 'Makanan & Minuman', rak: 'C2', satuan: 'pcs',    harga: 6000,  stok: 17,  hist: [0, 1, 1, 1] },
  { kode: 'MN-005', nama: 'Mi Instan Goreng',                   kategori: 'Makanan & Minuman', rak: 'C2', satuan: 'pcs',    harga: 3500,  stok: 60,  hist: [0, 0, 0, 0] },
  { kode: 'MN-006', nama: 'Biskuit Kelapa',                     kategori: 'Makanan & Minuman', rak: 'C2', satuan: 'pcs',    harga: 7000,  stok: 30,  hist: [1, 0, 0, 0] },
  { kode: 'MN-007', nama: 'Keripik Singkong',                   kategori: 'Makanan & Minuman', rak: 'C2', satuan: 'pcs',    harga: 10000, stok: 25,  hist: [0, 0, 0, 0] },
  { kode: 'SM-001', nama: 'Beras 5 kg',                         kategori: 'Sembako',           rak: 'D1', satuan: 'karung', harga: 75000, stok: 10,  hist: [0, 0, 1, 0] },
  { kode: 'SM-002', nama: 'Minyak Goreng 2 L',                  kategori: 'Sembako',           rak: 'D1', satuan: 'pouch',  harga: 38000, stok: 15,  hist: [0, 0, 0, 0] },
  { kode: 'SM-003', nama: 'Gula Pasir 1 kg',                    kategori: 'Sembako',           rak: 'D1', satuan: 'pcs',    harga: 18000, stok: 21,  hist: [1, 0, 0, 1] },
  { kode: 'SM-004', nama: 'Telur 1 kg',                         kategori: 'Sembako',           rak: 'D1', satuan: 'kg',     harga: 30000, stok: 8,   hist: [0, 1, 1, 0] },
  { kode: 'KH-001', nama: 'Sabun Mandi Batang',                 kategori: 'Kebutuhan Harian',  rak: 'E1', satuan: 'pcs',    harga: 5000,  stok: 40,  hist: [0, 0, 0, 0] },
  { kode: 'KH-002', nama: 'Pasta Gigi 190 g',                   kategori: 'Kebutuhan Harian',  rak: 'E1', satuan: 'pcs',    harga: 15000, stok: 25,  hist: [0, 0, 1, 0] },
  { kode: 'KH-003', nama: 'Tisu Wajah 250 Lembar',              kategori: 'Kebutuhan Harian',  rak: 'E1', satuan: 'pack',   harga: 12000, stok: 30,  hist: [0, 0, 0, 0] },
  { kode: 'KH-004', nama: 'Masker Medis 1 Box',                 kategori: 'Kebutuhan Harian',  rak: 'E1', satuan: 'box',    harga: 25000, stok: 12,  hist: [0, 0, 0, 0] },
];

/* Riwayat 4 stock opname terakhir (data ilustrasi) */
const SEED_RIWAYAT = [
  { kode: 'SO-2026-08', tanggal: '2026-08-31', dihitung: 30, sesuai: 20, selisih: 10, nilai: -405000, akurasi: 66.7, status: 'Disetujui' },
  { kode: 'SO-2026-09', tanggal: '2026-09-30', dihitung: 30, sesuai: 21, selisih: 9,  nilai: -298000, akurasi: 70.0, status: 'Disetujui' },
  { kode: 'SO-2026-10', tanggal: '2026-10-31', dihitung: 30, sesuai: 23, selisih: 7,  nilai: -214000, akurasi: 76.7, status: 'Disetujui' },
  { kode: 'SO-2026-11', tanggal: '2026-11-30', dihitung: 30, sesuai: 21, selisih: 9,  nilai: -342000, akurasi: 70.0, status: 'Disetujui' },
];

/* Agar bisa dipakai juga saat pengujian dengan Node.js */
if (typeof module !== 'undefined') module.exports = { SEED_USERS, SEED_RAK, SEED_BARANG, SEED_RIWAYAT };
