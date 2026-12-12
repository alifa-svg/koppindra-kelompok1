/* Halaman Kepala Operasional: dasbor, jadwal, ringkasan, persetujuan, laporan */
const sesi = sesiWajib('kepala');
pasangTopbar(sesi);

const isi = document.getElementById('isi');
let view = 'dasbor';
document.querySelectorAll('#nav button').forEach((b) => b.addEventListener('click', () => {
  view = b.dataset.v;
  document.querySelectorAll('#nav button').forEach((x) => x.classList.toggle('aktif', x === b));
  render();
}));

const tglID = (iso) => { const [y, m, d] = iso.split('-'); const bln = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']; return `${Number(d)} ${bln[Number(m)]} ${y}`; };
const blnPendek = (iso) => ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Number(iso.split('-')[1])] + ' ' + iso.split('-')[0];
const pct = (x) => String(x).replace('.', ',') + '%';

function render() { ({ dasbor, jadwal, ringkasan, persetujuan, laporan })[view](); }

/* ================= DASBOR ================= */
function dasbor() {
  const d = Store.dasbor();
  const l = d.last;
  isi.innerHTML = `
    <h1 class="judul-halaman">Dashboard Stock Opname</h1>
    <p class="sub-halaman">Hasil ${esc(l.kode)} · ${tglID(l.tanggal)}${d.aktif ? ` · <span class="badge b-kuning">${esc(d.aktif.kode)} sedang ${d.aktif.status === 'menunggu' ? 'menunggu persetujuan' : 'berjalan'}</span>` : ''}</p>
    <div class="baris-kpi">
      <div class="kpi"><div class="angka">${pct(l.akurasi)}</div><div class="label">Akurasi stok — ${l.sesuai} dari ${l.dihitung} barang sesuai</div></div>
      <div class="kpi"><div class="angka merah">${l.selisih} barang</div><div class="label">Barang selisih pada SO terakhir</div></div>
      <div class="kpi"><div class="angka ${l.nilai < 0 ? 'merah' : ''}">${fmt(l.nilai)}</div><div class="label">Nilai selisih bersih</div></div>
      <div class="kpi"><div class="angka kuning">${d.prioTinggi.length} barang</div><div class="label">Prioritas tinggi (selisih ≥3 dari 4 SO)</div></div>
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px" class="grid-dasbor">
      <div class="kartu">
        <h3>Akurasi stok 4 SO terakhir</h3>
        <div class="grafik">${d.tren.map((r) => `
          <div class="batang"><div class="nilai">${pct(r.akurasi)}</div>
            <div class="isi" style="height:${Math.round(r.akurasi)}%"></div>
            <div class="lbl">${blnPendek(r.tanggal)}</div></div>`).join('')}
        </div>
        <p class="bantuan">Akurasi = barang sesuai ÷ barang dihitung.</p>
      </div>
      <div class="kartu">
        <h3>Barang prioritas cek</h3>
        <p class="bantuan" style="margin-bottom:8px">Ditandai otomatis dari riwayat selisih 4 SO terakhir.</p>
        ${d.prioTinggi.length ? d.prioTinggi.map((b) => `
          <div class="item" style="cursor:default"><div><div class="kd">${b.kode} · Rak ${b.rak}</div><div class="nm">${esc(b.nama)}</div></div>
          <span class="badge b-kuning">${Store.freq(b)}× selisih</span></div>`).join('') : '<p class="bantuan">Tidak ada barang prioritas tinggi.</p>'}
        <p class="bantuan" style="margin-top:8px">Prioritas sedang: ${d.sedang} barang.</p>
      </div>
    </div>
    <div class="kartu" style="background:var(--hijau-muda); border-color:#CBE3D4">
      <b>SO berikutnya</b> — ${d.aktif ? `${esc(d.aktif.kode)} (${tglID(d.aktif.tanggal)})` : `SO-2026-${d.nomorBerikut} belum dijadwalkan`}
      ${d.aktif ? '' : ' · <a href="#" id="keJadwal">Buat jadwal sekarang</a>'}
    </div>`;
  const a = document.getElementById('keJadwal');
  if (a) a.addEventListener('click', (e) => { e.preventDefault(); document.querySelector('[data-v="jadwal"]').click(); });
  if (innerWidth < 900) document.querySelector('.grid-dasbor').style.gridTemplateColumns = '1fr';
}

/* ================= JADWAL ================= */
function jadwal() {
  const s = Store.load();
  if (s.aktif) {
    const total = s.aktif.penugasan.reduce((a, p) => a + p.items.length, 0);
    isi.innerHTML = `
      <h1 class="judul-halaman">Jadwal Stock Opname</h1>
      <p class="sub-halaman">${esc(s.aktif.kode)} · ${tglID(s.aktif.tanggal)} · mulai ${esc(s.aktif.jam)} WIB · ${esc(s.aktif.jenis)}</p>
      <div class="kartu">
        <h3>Pembagian rak dan petugas</h3>
        <table><thead><tr><th>Rak</th><th>Kategori</th><th class="angka">Jumlah barang</th><th>Petugas</th><th>Status</th></tr></thead>
        <tbody>${s.aktif.penugasan.map((p) => `<tr><td><b>${p.rak}</b></td><td>${esc(p.kategori)}</td>
          <td class="angka">${p.items.length}</td><td>${esc(p.petugas)}</td>
          <td><span class="badge ${p.status === 'terkirim' ? 'b-hijau' : 'b-abu'}">${p.status === 'terkirim' ? 'Terkirim' : 'Belum dikirim'}</span></td></tr>`).join('')}
        </tbody></table>
        <p class="bantuan" style="margin-top:8px">Total ${total} barang di ${s.aktif.penugasan.length} rak. Daftar hitung sudah terkirim ke HP petugas (buka <b>petugas.html</b> dengan akun rina/budi/sari/andi untuk demo).</p>
      </div>`;
    return;
  }
  isi.innerHTML = `
    <h1 class="judul-halaman">Buat Jadwal Stock Opname</h1>
    <p class="sub-halaman">Atur tanggal pelaksanaan; rak otomatis dibagi ke petugas.</p>
    <div style="display:grid; grid-template-columns: 300px 1fr; gap:14px" class="grid-jadwal">
      <div class="kartu">
        <h3>Detail jadwal</h3>
        <div class="form-baris"><label>ID stock opname</label><input value="SO-2026-${s.nomorBerikut}" disabled></div>
        <div class="form-baris"><label for="jTgl">Tanggal pelaksanaan</label><input id="jTgl" type="date" value="2026-12-31"></div>
        <div class="form-baris"><label for="jJenis">Jenis</label><select id="jJenis"><option>SO bulanan</option><option>SO khusus</option></select></div>
        <div class="form-baris"><label for="jJam">Jam mulai</label><input id="jJam" value="07.30"></div>
        <div class="form-baris"><label style="font-weight:400; display:flex; gap:8px; align-items:center">
          <input type="checkbox" id="jPrio" checked style="width:auto"> Hitung barang prioritas tinggi lebih dulu</label></div>
        <button class="btn btn-hijau" style="width:100%" id="jSimpan">Simpan &amp; Kirim ke Petugas</button>
      </div>
      <div class="kartu">
        <h3>Pembagian rak dan petugas</h3>
        <table><thead><tr><th>Rak</th><th>Kategori</th><th class="angka">Jumlah barang</th><th>Petugas</th></tr></thead>
        <tbody>${s.rak.map((r) => `<tr><td><b>${r.kode}</b></td><td>${esc(r.kategori)}</td>
          <td class="angka">${s.barang.filter((b) => b.rak === r.kode).length}</td><td>${esc(r.petugas)}</td></tr>`).join('')}</tbody></table>
      </div>
    </div>`;
  if (innerWidth < 900) document.querySelector('.grid-jadwal').style.gridTemplateColumns = '1fr';
  document.getElementById('jSimpan').addEventListener('click', () => {
    try {
      const so = Store.buatJadwal({ tanggal: document.getElementById('jTgl').value, jam: document.getElementById('jJam').value, jenis: document.getElementById('jJenis').value, prioritasDulu: document.getElementById('jPrio').checked });
      toast('Jadwal ' + so.kode + ' tersimpan — daftar hitung terkirim ke petugas.');
      jadwal();
    } catch (e) { toast(e.message, true); }
  });
}

/* ================= RINGKASAN ================= */
function ringkasan() {
  const r = Store.ringkasan();
  if (!r) { isi.innerHTML = kosong('Ringkasan Selisih', 'Belum ada stock opname berjalan. Ringkasan SO sebelumnya ada di menu Laporan & Riwayat.'); return; }
  isi.innerHTML = `
    <h1 class="judul-halaman">Ringkasan Selisih ${esc(r.kode)}</h1>
    <p class="sub-halaman">Status: ${r.status === 'menunggu' ? 'seluruh rak terkirim — menunggu persetujuan' : 'penghitungan sedang berjalan'}</p>
    <div class="baris-kpi">
      <div class="kpi"><div class="angka tua">${r.dihitung}/${r.total}</div><div class="label">Barang dihitung</div></div>
      <div class="kpi"><div class="angka">${r.sesuai} barang</div><div class="label">Sesuai (stok fisik = stok sistem)</div></div>
      <div class="kpi"><div class="angka merah">${r.rows.length} barang</div><div class="label">Selisih (${-r.unitKurang} unit kurang · ${r.unitLebih} lebih)</div></div>
      <div class="kpi"><div class="angka ${r.nilai < 0 ? 'merah' : ''}">${fmt(r.nilai)}</div><div class="label">Nilai selisih bersih</div></div>
    </div>
    <div class="kartu">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px">
        <h3 style="margin:0">Daftar barang selisih</h3>
        <button class="btn btn-putih btn-kecil" id="unduhCsv">Unduh CSV (Excel)</button>
      </div>
      ${r.rows.length ? `<table><thead><tr><th>Kode</th><th>Barang</th><th>Rak</th><th class="angka">Sistem</th><th class="angka">Fisik</th>
        <th class="angka">Selisih</th><th class="angka">Nilai</th><th>Alasan</th><th>Petugas</th></tr></thead>
        <tbody>${r.rows.map((x) => `<tr><td>${x.kode}</td><td>${esc(x.nama)}</td><td>${x.rak}</td>
          <td class="angka">${x.stokSistem}</td><td class="angka">${x.fisik}</td>
          <td class="angka ${x.selisih < 0 ? 'merah-t' : 'hijau-t'}">${x.selisih > 0 ? '+' : ''}${x.selisih}</td>
          <td class="angka ${x.nilai < 0 ? 'merah-t' : 'hijau-t'}">${fmt(x.nilai)}</td>
          <td><span class="badge ${x.alasan === 'Hilang' ? 'b-merah' : x.alasan === 'Rusak' ? 'b-kuning' : 'b-abu'}">${esc(x.alasan || '-')}</span></td>
          <td>${esc(x.petugas)}</td></tr>`).join('')}</tbody></table>` : '<p class="bantuan">Belum ada selisih yang tercatat.</p>'}
    </div>
    ${r.perAlasan.length ? `<div class="kartu"><h3>Rekap per alasan</h3>
      <table><thead><tr><th>Alasan</th><th class="angka">Jumlah barang</th><th class="angka">Nilai selisih</th></tr></thead>
      <tbody>${r.perAlasan.map((a) => `<tr><td>${a.alasan}</td><td class="angka">${a.jumlah}</td><td class="angka ${a.nilai < 0 ? 'merah-t' : ''}">${fmt(a.nilai)}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
  const btn = document.getElementById('unduhCsv');
  if (btn) btn.addEventListener('click', () => unduhCSV(
    ['Kode', 'Barang', 'Rak', 'Stok Sistem', 'Stok Fisik', 'Selisih', 'Nilai', 'Alasan', 'Petugas'],
    r.rows.map((x) => [x.kode, x.nama, x.rak, x.stokSistem, x.fisik, x.selisih, x.nilai, x.alasan || '', x.petugas]),
    'ringkasan-selisih-' + r.kode + '.csv'));
}

/* ================= PERSETUJUAN ================= */
function persetujuan() {
  const s = Store.load();
  const r = Store.ringkasan();
  if (!r) { isi.innerHTML = kosong('Persetujuan', 'Belum ada stock opname berjalan.'); return; }
  const siap = r.status === 'menunggu';
  isi.innerHTML = `
    <h1 class="judul-halaman">Persetujuan Hasil ${esc(r.kode)}</h1>
    <p class="sub-halaman">${siap ? 'Periksa penyesuaian stok sebelum disetujui.' : 'Menunggu seluruh rak terkirim (' + s.aktif.penugasan.filter((p) => p.status === 'terkirim').length + ' dari ' + s.aktif.penugasan.length + ' rak).'}</p>
    <div style="display:grid; grid-template-columns: 1fr 300px; gap:14px" class="grid-setuju">
      <div class="kartu">
        <h3>Penyesuaian stok — ${r.rows.length} barang</h3>
        ${r.rows.length ? `<table><thead><tr><th>Kode</th><th>Barang</th><th class="angka">Stok sistem</th><th class="angka">Stok fisik</th><th class="angka">Stok baru</th><th>Alasan</th></tr></thead>
        <tbody>${r.rows.map((x) => `<tr><td>${x.kode}</td><td>${esc(x.nama)}</td><td class="angka">${x.stokSistem}</td>
          <td class="angka">${x.fisik}</td><td class="angka hijau-t"><b>${x.fisik}</b></td>
          <td><span class="badge ${x.alasan === 'Hilang' ? 'b-merah' : x.alasan === 'Rusak' ? 'b-kuning' : 'b-abu'}">${esc(x.alasan || '-')}</span></td></tr>`).join('')}</tbody></table>`
        : '<p class="bantuan">Tidak ada selisih — seluruh stok sesuai.</p>'}
      </div>
      <div class="kartu">
        <h3>Keputusan</h3>
        <p style="font-size:13px; margin-bottom:4px">Total penyesuaian</p>
        <div class="angka" style="font-size:22px; font-weight:700; color:var(--merah)">${r.unitKurang + r.unitLebih} unit</div>
        <p style="font-size:13px; margin:10px 0 4px">Nilai selisih bersih</p>
        <div style="font-size:22px; font-weight:700; color:${r.nilai < 0 ? 'var(--merah)' : 'var(--hijau)'}">${fmt(r.nilai)}</div>
        <div class="form-baris" style="margin-top:14px"><label for="pCatatan">Catatan Kepala Operasional</label>
          <textarea id="pCatatan" rows="3" placeholder="Tulis catatan…"></textarea></div>
        <button class="btn btn-hijau" style="width:100%; margin-bottom:8px" id="pSetujui" ${siap ? '' : 'disabled'}>Setujui Hasil SO</button>
        <button class="btn btn-putih" style="width:100%" id="pUlang" ${siap ? '' : 'disabled'}>Minta Hitung Ulang</button>
        <p class="bantuan" style="margin-top:10px">Setelah disetujui, stok sistem disesuaikan dengan stok fisik dan tercatat di riwayat.</p>
      </div>
    </div>`;
  if (innerWidth < 900) document.querySelector('.grid-setuju').style.gridTemplateColumns = '1fr';
  document.getElementById('pSetujui').addEventListener('click', () => {
    try {
      const h = Store.setujui(document.getElementById('pCatatan').value);
      toast('Hasil ' + h.kode + ' disetujui — stok dan riwayat diperbarui.');
      document.querySelector('[data-v="dasbor"]').click();
    } catch (e) { toast(e.message, true); }
  });
  document.getElementById('pUlang').addEventListener('click', () => {
    try { Store.hitungUlang(); toast('Hitung ulang diminta — seluruh rak kembali ke petugas.'); persetujuan(); }
    catch (e) { toast(e.message, true); }
  });
}

/* ================= LAPORAN ================= */
function laporan() {
  const s = Store.load();
  const sering = Store.seringSelisih();
  isi.innerHTML = `
    <h1 class="judul-halaman">Laporan &amp; Riwayat Selisih</h1>
    <p class="sub-halaman">Riwayat stock opname dan barang yang paling sering selisih.</p>
    <div class="kartu">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px">
        <h3 style="margin:0">Riwayat stock opname</h3>
        <button class="btn btn-putih btn-kecil" id="unduhRiwayat">Unduh CSV (Excel)</button>
      </div>
      <table><thead><tr><th>ID SO</th><th>Tanggal</th><th class="angka">Dihitung</th><th class="angka">Sesuai</th>
        <th class="angka">Selisih</th><th class="angka">Nilai</th><th class="angka">Akurasi</th><th>Status</th></tr></thead>
      <tbody>${s.riwayat.slice().reverse().map((r) => `<tr><td><b>${r.kode}</b></td><td>${tglID(r.tanggal)}</td>
        <td class="angka">${r.dihitung}</td><td class="angka">${r.sesuai}</td><td class="angka">${r.selisih}</td>
        <td class="angka ${r.nilai < 0 ? 'merah-t' : ''}">${fmt(r.nilai)}</td><td class="angka">${pct(r.akurasi)}</td>
        <td><span class="badge b-hijau">${esc(r.status)}</span></td></tr>`).join('')}</tbody></table>
    </div>
    <div class="kartu">
      <h3>Barang paling sering selisih (4 SO terakhir)</h3>
      <table><thead><tr><th>Kode</th><th>Barang</th><th>Rak</th><th class="angka">Frekuensi</th><th>Prioritas</th></tr></thead>
      <tbody>${sering.map((b) => `<tr><td>${b.kode}</td><td>${esc(b.nama)}</td><td>${b.rak}</td>
        <td class="angka">${b.f} dari 4 SO</td>
        <td><span class="badge ${b.prio === 'Tinggi' ? 'b-kuning' : 'b-abu'}">${b.prio}</span></td></tr>`).join('')}</tbody></table>
    </div>`;
  document.getElementById('unduhRiwayat').addEventListener('click', () => unduhCSV(
    ['ID SO', 'Tanggal', 'Dihitung', 'Sesuai', 'Selisih', 'Nilai', 'Akurasi (%)', 'Status'],
    s.riwayat.map((r) => [r.kode, r.tanggal, r.dihitung, r.sesuai, r.selisih, r.nilai, r.akurasi, r.status]),
    'riwayat-stock-opname.csv'));
}

/* ---------- util ---------- */
function kosong(judul, pesan) {
  return `<h1 class="judul-halaman">${judul}</h1><div class="kartu" style="text-align:center; padding:30px">
    <p class="sub-halaman" style="margin:0">${pesan}</p></div>`;
}
function unduhCSV(header, rows, nama) {
  const q = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  const csv = [header, ...rows].map((r) => r.map(q).join(';')).join('\r\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = nama; a.click();
  URL.revokeObjectURL(a.href);
  toast('Berkas ' + nama + ' diunduh.');
}

render();
