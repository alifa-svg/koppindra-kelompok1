# Stock Opname Digital KOPPINDRA — Program Demo

Aplikasi web **Stock Opname Digital** untuk Koperasi Pegawai Unindra (KOPPINDRA),
dibuat sebagai kelanjutan prototipe Figma pada Tugas Kelompok Sistem Informasi
(Kelompok 1, kelas Y3H, Teknik Informatika, Universitas Indraprasta PGRI).

> **Seluruh data adalah data ilustrasi (dummy), bukan data asli koperasi.**

## Cara menjalankan

**Cara 1 — langsung:** buka `index.html` dengan dobel-klik (Chrome/Edge/Firefox).

**Cara 2 — lewat server lokal** (disarankan, agar kamera pemindai bisa dipakai):

```bash
# dari folder ini
python -m http.server 8000
# lalu buka http://localhost:8000
```

**Cara 3 — publish gratis (GitHub Pages):**
1. Buat repository baru di GitHub, upload seluruh isi folder ini.
2. Buka Settings → Pages → Source: `main` branch → Save.
3. Alamatnya jadi `https://<username>.github.io/<nama-repo>/` — otomatis HTTPS,
   jadi pemindai barcode lewat kamera HP langsung bisa dipakai.

## Akun demo (password semua: `123456`)

| Username | Peran | Halaman |
|---|---|---|
| `dina` | Kepala Operasional | dashboard, jadwal SO, ringkasan selisih, persetujuan, laporan |
| `rina`, `budi`, `sari`, `andi` | Petugas | daftar hitung rak, input hitung, pindai barcode |
| `admin` | Admin | data pengguna, rak, sinkronisasi (simulasi), reset data demo |

## Alur demo (±5 menit)

> **Penting:** data demo tersimpan di localStorage, jadi **jalankan seluruh alur
> pada satu browser/perangkat yang sama** dengan berganti akun (tombol *Keluar*).
> Browser atau perangkat lain punya data sendiri-sendiri — data lintas perangkat
> baru tersedia pada versi produksi yang memakai server + MySQL.

1. Login **dina** → menu **Jadwal SO** → *Simpan & Kirim ke Petugas* (SO-2026-12).
2. *Keluar*, login **rina** → hitung rak A1 dan A2 → *Kirim Hasil Rak*.
   Coba isi jumlah yang berbeda dari stok: aplikasi mewajibkan alasan
   (rusak / hilang / salah catat). Stok sistem sengaja disembunyikan.
3. Ulangi untuk **budi** (B1, B2), **sari** (C1, C2), **andi** (D1, E1).
4. Login **dina** lagi → **Ringkasan Selisih** (bisa unduh CSV) →
   **Persetujuan** → *Setujui Hasil SO* atau *Minta Hitung Ulang*.
5. Lihat **Dashboard**: akurasi, nilai selisih, tren 4 SO, dan barang prioritas cek
   ter-update otomatis. Riwayat bertambah di **Laporan & Riwayat**.
6. Demo pemindaian barcode: jalankan alur di **HP** (setelah di-publish ke
   GitHub Pages agar HTTPS), buka `barcodes.html` di laptop, lalu dari halaman
   petugas tekan **Pindai Barcode** dan arahkan kamera ke layar laptop.

Untuk mengulang demo dari awal: login `admin` → **Reset Data Demo**.

## Bagaimana dengan database?

- **Versi demo (folder ini):** data disimpan di **localStorage browser**
  (`js/data.js` = data awal, `js/store.js` = logika + penyimpanan). Tidak butuh
  server database, bisa di-hosting statis gratis, tapi data hanya tersimpan di
  browser masing-masing — cukup untuk demo dan uji prototipe.
- **Versi produksi (rencana BAB III–V laporan):** PHP (Laravel) + **MySQL**.
  Rancangan tabelnya sudah ada di **`schema.sql`** (8 tabel sesuai ERD Gambar 3.1),
  tinggal dijalankan di MySQL: `mysql -u root -p < schema.sql`.
- Jika nanti dibangun dengan Laravel: **jangan commit file `.env`**
  (berisi password database) ke GitHub — masukkan ke `.gitignore`,
  dan simpan kata sandi pengguna sebagai hash (bcrypt), bukan teks asli.

## Struktur folder

```
index.html        halaman login
petugas.html      petugas: daftar hitung rak + input hitung + pindai barcode
kepala.html       kepala operasional: 5 menu (dashboard s.d. laporan)
admin.html        admin: pengguna, rak, sinkronisasi (simulasi), reset demo
barcodes.html     lembar barcode demo (CODE128) untuk uji pemindaian
css/style.css     tampilan (tema hijau KOPPINDRA)
js/data.js        data ilustrasi: 30 barang, 8 rak, 6 pengguna, riwayat 4 SO
js/store.js       logika utama + penyimpanan localStorage
js/ui.js          komponen antarmuka bersama (toast, topbar, penjaga sesi)
js/petugas.js     logika halaman petugas
js/kepala.js      logika halaman kepala operasional
schema.sql        rancangan database MySQL untuk versi produksi
```

## Keterbatasan versi demo

- Data tersimpan per browser (localStorage), sehingga belum multi-pengguna/multi-perangkat sungguhan, dan login belum memakai hash + sesi server.
- Pemindai barcode butuh internet (pustaka dari CDN) dan HTTPS/localhost.
- Sinkronisasi ke aplikasi penjualan hanya simulasi.

Hal-hal di atas ditangani pada tahap pembangunan aplikasi sesuai roadmap 2027
di BAB V laporan.
