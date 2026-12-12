/* ============================================================
   STORE — penyimpanan & logika utama (versi demo)
   Data demo disimpan di localStorage browser. Pada versi
   produksi, bagian ini digantikan basis data MySQL di server
   (lihat schema.sql dan BAB III laporan).
   ============================================================ */

/* Shim supaya logika ini juga bisa diuji dengan Node.js */
const LS = (typeof localStorage !== 'undefined') ? localStorage : {
  _d: {},
  getItem(k) { return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
  setItem(k, v) { this._d[k] = String(v); },
  removeItem(k) { delete this._d[k]; },
};
if (typeof module !== 'undefined' && typeof localStorage === 'undefined') {
  const d = require('./data.js');
  globalThis.SEED_USERS = d.SEED_USERS; globalThis.SEED_RAK = d.SEED_RAK;
  globalThis.SEED_BARANG = d.SEED_BARANG; globalThis.SEED_RIWAYAT = d.SEED_RIWAYAT;
}

const Store = {
  KEY: 'so_koppindra_v1',
  SESI: 'so_koppindra_sesi',

  /* ---------- dasar ---------- */
  bawaan() {
    return {
      users: JSON.parse(JSON.stringify(SEED_USERS)),
      rak: JSON.parse(JSON.stringify(SEED_RAK)),
      barang: JSON.parse(JSON.stringify(SEED_BARANG)),
      riwayat: JSON.parse(JSON.stringify(SEED_RIWAYAT)),
      aktif: null,          // SO yang sedang berjalan
      nomorBerikut: 12,     // SO-2026-12 adalah SO berikutnya
    };
  },
  load() {
    const raw = LS.getItem(this.KEY);
    if (!raw) { const s = this.bawaan(); this.save(s); return s; }
    try { return JSON.parse(raw); } catch (e) { const s = this.bawaan(); this.save(s); return s; }
  },
  save(s) { LS.setItem(this.KEY, JSON.stringify(s)); },
  reset() { LS.removeItem(this.KEY); LS.removeItem(this.SESI); return this.load(); },

  /* ---------- autentikasi (versi demo; produksi memakai hash + sesi server) ---------- */
  login(username, pass) {
    const s = this.load();
    const u = s.users.find((x) => x.username === username.trim().toLowerCase() && x.pass === pass);
    if (!u) return null;
    LS.setItem(this.SESI, JSON.stringify({ username: u.username, nama: u.nama, peran: u.peran, label: u.label }));
    return u;
  },
  sesi() { const raw = LS.getItem(this.SESI); return raw ? JSON.parse(raw) : null; },
  logout() { LS.removeItem(this.SESI); },

  /* ---------- util ---------- */
  rupiah(n) {
    const neg = n < 0; const v = Math.abs(Math.round(n));
    const str = 'Rp' + v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '−' : (n > 0 ? '+' : '')) + str;
  },
  freq(b) { return (b.hist || []).reduce((a, x) => a + x, 0); },
  prioritas(b) { const f = this.freq(b); return f >= 3 ? 'Tinggi' : (f === 2 ? 'Sedang' : 'Rendah'); },

  /* ---------- jadwal SO ---------- */
  buatJadwal({ tanggal, jam, jenis, prioritasDulu }) {
    const s = this.load();
    if (s.aktif) throw new Error('Masih ada stock opname yang belum selesai: ' + s.aktif.kode);
    const kode = 'SO-2026-' + s.nomorBerikut;
    const urut = (items) => {
      if (!prioritasDulu) return items;
      return items.slice().sort((a, b) => this.freq(this.cariBarang(s, b.kode)) - this.freq(this.cariBarang(s, a.kode)));
    };
    s.aktif = {
      kode, tanggal, jam, jenis, status: 'berjalan', catatan: '',
      penugasan: s.rak.map((r) => ({
        rak: r.kode, kategori: r.kategori, petugas: r.petugas, status: 'belum',
        items: urut(s.barang.filter((b) => b.rak === r.kode).map((b) => ({
          kode: b.kode, stokSistem: b.stok, fisik: null, alasan: null, catatan: '',
        }))),
      })),
    };
    this.save(s);
    return s.aktif;
  },
  cariBarang(s, kode) { return s.barang.find((b) => b.kode === kode); },

  /* ---------- penghitungan oleh petugas ---------- */
  tugasPetugas(username) {
    const s = this.load();
    if (!s.aktif) return [];
    return s.aktif.penugasan.filter((p) => p.petugas === username);
  },
  simpanHitung(rakKode, itemKode, fisik, alasan, catatan) {
    const s = this.load();
    if (!s.aktif) throw new Error('Tidak ada stock opname yang berjalan.');
    const rak = s.aktif.penugasan.find((p) => p.rak === rakKode);
    const it = rak && rak.items.find((i) => i.kode === itemKode);
    if (!it) throw new Error('Barang tidak ditemukan.');
    if (fisik === null || fisik === '' || isNaN(fisik) || Number(fisik) < 0) throw new Error('Jumlah fisik harus diisi angka 0 atau lebih.');
    const f = Math.round(Number(fisik));
    if (f !== it.stokSistem && !alasan) throw new Error('Jumlah berbeda dengan stok sistem — alasan wajib dipilih (rusak, hilang, atau salah catat).');
    it.fisik = f;
    it.alasan = (f === it.stokSistem) ? null : alasan;
    it.catatan = catatan || '';
    this.save(s);
    return it;
  },
  kirimRak(rakKode) {
    const s = this.load();
    const rak = s.aktif && s.aktif.penugasan.find((p) => p.rak === rakKode);
    if (!rak) throw new Error('Rak tidak ditemukan.');
    const belum = rak.items.filter((i) => i.fisik === null);
    if (belum.length) throw new Error('Masih ada ' + belum.length + ' barang yang belum dihitung di rak ' + rakKode + '.');
    rak.status = 'terkirim';
    if (s.aktif.penugasan.every((p) => p.status === 'terkirim')) s.aktif.status = 'menunggu';
    this.save(s);
    return s.aktif.status;
  },

  /* ---------- ringkasan & persetujuan ---------- */
  ringkasan() {
    const s = this.load();
    if (!s.aktif) return null;
    const semua = s.aktif.penugasan.flatMap((p) => p.items.map((i) => ({ ...i, rak: p.rak, petugas: p.petugas })));
    const dihitung = semua.filter((i) => i.fisik !== null);
    const baris = dihitung.map((i) => {
      const b = this.cariBarang(s, i.kode);
      const selisih = i.fisik - i.stokSistem;
      return { ...i, nama: b.nama, selisih, nilai: selisih * b.harga };
    });
    const selisihRows = baris.filter((r) => r.selisih !== 0);
    return {
      kode: s.aktif.kode, status: s.aktif.status,
      total: semua.length, dihitung: dihitung.length,
      sesuai: baris.length - selisihRows.length,
      rows: selisihRows,
      unitKurang: selisihRows.filter((r) => r.selisih < 0).reduce((a, r) => a + r.selisih, 0),
      unitLebih: selisihRows.filter((r) => r.selisih > 0).reduce((a, r) => a + r.selisih, 0),
      nilai: selisihRows.reduce((a, r) => a + r.nilai, 0),
      perAlasan: ['Hilang', 'Rusak', 'Salah catat'].map((a) => ({
        alasan: a,
        jumlah: selisihRows.filter((r) => r.alasan === a).length,
        nilai: selisihRows.filter((r) => r.alasan === a).reduce((x, r) => x + r.nilai, 0),
      })).filter((x) => x.jumlah > 0),
    };
  },
  setujui(catatan) {
    const s = this.load();
    if (!s.aktif) throw new Error('Tidak ada stock opname yang berjalan.');
    if (s.aktif.status !== 'menunggu') throw new Error('Seluruh rak harus terkirim sebelum hasil disetujui.');
    const ring = this.ringkasan();
    s.aktif.penugasan.forEach((p) => p.items.forEach((i) => {
      const b = this.cariBarang(s, i.kode);
      const selisih = i.fisik - i.stokSistem;
      b.hist = [...(b.hist || [0, 0, 0, 0]).slice(1), selisih !== 0 ? 1 : 0]; // geser jendela 4 SO
      b.stok = i.fisik;                                                       // penyesuaian stok
    }));
    s.riwayat.push({
      kode: s.aktif.kode, tanggal: s.aktif.tanggal, dihitung: ring.dihitung,
      sesuai: ring.sesuai, selisih: ring.rows.length, nilai: ring.nilai,
      akurasi: Math.round((ring.sesuai / ring.dihitung) * 1000) / 10,
      status: 'Disetujui', catatan: catatan || '',
      detail: ring.rows,
    });
    s.aktif = null;
    s.nomorBerikut += 1;
    this.save(s);
    return s.riwayat[s.riwayat.length - 1];
  },
  hitungUlang() {
    const s = this.load();
    if (!s.aktif) throw new Error('Tidak ada stock opname yang berjalan.');
    s.aktif.penugasan.forEach((p) => { p.status = 'belum'; });
    s.aktif.status = 'berjalan';
    this.save(s);
  },

  /* ---------- indikator dasbor ---------- */
  dasbor() {
    const s = this.load();
    const last = s.riwayat[s.riwayat.length - 1];
    const prio = s.barang.filter((b) => this.prioritas(b) === 'Tinggi')
      .sort((a, b) => this.freq(b) - this.freq(a));
    return {
      last,
      tren: s.riwayat.slice(-4),
      prioTinggi: prio,
      sedang: s.barang.filter((b) => this.prioritas(b) === 'Sedang').length,
      aktif: s.aktif ? { kode: s.aktif.kode, status: s.aktif.status, tanggal: s.aktif.tanggal } : null,
      nomorBerikut: s.nomorBerikut,
    };
  },
  seringSelisih() {
    const s = this.load();
    return s.barang.map((b) => ({ ...b, f: this.freq(b), prio: this.prioritas(b) }))
      .filter((b) => b.f > 0).sort((a, b) => b.f - a.f);
  },
};

if (typeof module !== 'undefined') module.exports = Store;
