/* Halaman petugas: daftar hitung rak + input hitung (pindai barcode / ketik kode) */
const sesi = sesiWajib('petugas');
pasangTopbar(sesi);

let rakAktif = null;      // kode rak yang sedang dibuka
let itemAktif = null;     // kode barang pada modal
let pemindai = null;

function render() {
  const isi = document.getElementById('isi');
  const tugas = Store.tugasPetugas(sesi.username);
  const s = Store.load();

  if (!s.aktif) {
    isi.innerHTML = `<div class="kartu" style="text-align:center; padding:34px 18px">
      <h3>Belum ada stock opname berjalan</h3>
      <p class="sub-halaman" style="margin:8px 0 0">Tunggu Kepala Operasional membuat jadwal SO.<br>
      Riwayat terakhir: <b>${esc(s.riwayat[s.riwayat.length - 1].kode)}</b> (${esc(s.riwayat[s.riwayat.length - 1].status)})</p></div>`;
    document.getElementById('aksiBawah').style.display = 'none';
    return;
  }
  if (!tugas.length) {
    isi.innerHTML = `<div class="kartu"><h3>${esc(s.aktif.kode)}</h3><p class="sub-halaman">Tidak ada rak yang ditugaskan kepada Anda pada SO ini.</p></div>`;
    return;
  }
  if (!rakAktif || !tugas.find((p) => p.rak === rakAktif)) rakAktif = tugas[0].rak;
  const rak = tugas.find((p) => p.rak === rakAktif);
  const terhitung = rak.items.filter((i) => i.fisik !== null).length;

  isi.innerHTML = `
    <div class="kartu-rak" style="background:var(--hijau-tua); color:#fff; border:0">
      <div class="kepala-rak"><b style="font-size:17px">Rak ${esc(rak.rak)} · ${esc(rak.kategori)}</b>
        <span class="badge ${rak.status === 'terkirim' ? 'b-hijau' : 'b-kuning'}">${rak.status === 'terkirim' ? 'Terkirim' : 'Berjalan'}</span></div>
      <small style="color:#BFE3CD">${esc(s.aktif.kode)} · Petugas: ${esc(sesi.nama)}</small>
      <div style="display:flex; gap:8px; margin-top:10px; flex-wrap:wrap">
        ${tugas.map((p) => `<button class="btn btn-kecil ${p.rak === rakAktif ? 'btn-hijau' : 'btn-putih'}" data-rak="${p.rak}">Rak ${p.rak}</button>`).join('')}
      </div>
    </div>
    <div class="kartu-rak">
      <div class="kepala-rak"><b>Progres hitung</b><b>${terhitung} dari ${rak.items.length} barang</b></div>
      <div class="progres"><div class="isi" style="width:${(terhitung / rak.items.length) * 100}%"></div></div>
      <small class="bantuan">Stok sistem disembunyikan agar hasil hitung objektif.</small>
    </div>
    <div class="kartu-rak" style="padding:6px 14px">
      ${rak.items.map((i) => {
        const b = Store.cariBarang(s, i.kode);
        const prio = Store.prioritas(b);
        return `<div class="item" data-kode="${i.kode}">
          <div><div class="kd">${i.kode} ${prio === 'Tinggi' ? '<span class="badge b-kuning">Prioritas tinggi</span>' : ''}</div>
            <div class="nm">${esc(b.nama)}</div></div>
          <div class="hasil">${i.fisik === null
            ? '<span class="badge b-abu">Belum dihitung</span>'
            : `<b>${i.fisik}</b><br><small style="color:var(--abu)">dihitung${i.alasan ? ' · ' + esc(i.alasan) : ''}</small>`}</div>
        </div>`;
      }).join('')}
    </div>`;

  document.getElementById('aksiBawah').style.display = 'flex';
  document.getElementById('btnKirim').disabled = rak.status === 'terkirim';
  document.getElementById('btnKirim').textContent = rak.status === 'terkirim' ? 'Rak Terkirim' : `Kirim Hasil Rak ${rak.rak}`;

  isi.querySelectorAll('[data-rak]').forEach((b) => b.addEventListener('click', () => { rakAktif = b.dataset.rak; render(); }));
  isi.querySelectorAll('.item').forEach((el) => el.addEventListener('click', () => bukaInput(el.dataset.kode)));
}

/* ---------- modal input ---------- */
function bukaInput(kode) {
  const s = Store.load();
  const b = Store.cariBarang(s, kode);
  const rak = s.aktif.penugasan.find((p) => p.petugas === sesi.username && p.items.some((i) => i.kode === kode));
  if (!rak) { toast('Barang ' + kode + ' bukan tugas Anda pada SO ini.', true); return; }
  if (rak.status === 'terkirim') { toast('Rak ' + rak.rak + ' sudah terkirim. Minta hitung ulang bila perlu diubah.', true); return; }
  rakAktif = rak.rak; itemAktif = kode;
  const it = rak.items.find((i) => i.kode === kode);
  document.getElementById('mNama').textContent = b.nama;
  document.getElementById('mKode').textContent = kode + ' · Kategori ' + b.kategori + ' · Satuan ' + b.satuan;
  document.getElementById('mFisik').value = it.fisik === null ? '' : it.fisik;
  document.getElementById('mAlasan').value = it.alasan || '';
  document.getElementById('mCatatan').value = it.catatan || '';
  document.getElementById('modalInput').classList.add('tampil');
}
document.getElementById('mBatal').addEventListener('click', () => document.getElementById('modalInput').classList.remove('tampil'));
document.getElementById('mMinus').addEventListener('click', () => { const f = document.getElementById('mFisik'); f.value = Math.max(0, (Number(f.value) || 0) - 1); });
document.getElementById('mPlus').addEventListener('click', () => { const f = document.getElementById('mFisik'); f.value = (Number(f.value) || 0) + 1; });
document.getElementById('mSimpan').addEventListener('click', () => {
  try {
    Store.simpanHitung(rakAktif, itemAktif, document.getElementById('mFisik').value,
      document.getElementById('mAlasan').value || null, document.getElementById('mCatatan').value);
    document.getElementById('modalInput').classList.remove('tampil');
    toast('Hitungan ' + itemAktif + ' tersimpan.');
    render();
  } catch (e) { toast(e.message, true); }
});

/* ---------- pemindai barcode ---------- */
document.getElementById('btnScan').addEventListener('click', () => {
  document.getElementById('modalScan').classList.add('tampil');
  mulaiScan();
});
document.getElementById('scanTutup').addEventListener('click', tutupScan);
document.getElementById('kodeCari').addEventListener('click', () => {
  const kode = document.getElementById('kodeManual').value.trim().toUpperCase();
  if (!kode) return;
  tutupScan();
  bukaInput(kode);
});
function mulaiScan() {
  const info = document.getElementById('scanInfo');
  if (typeof Html5Qrcode === 'undefined') { info.textContent = 'Pustaka pemindai tidak termuat (butuh internet). Gunakan ketik kode.'; return; }
  try {
    pemindai = new Html5Qrcode('scanBox');
    pemindai.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 260, height: 130 } },
      (teks) => { const kode = teks.trim().toUpperCase(); tutupScan(); bukaInput(kode); },
      () => {});
    info.textContent = 'Kamera aktif — arahkan ke barcode.';
  } catch (e) { info.textContent = 'Kamera tidak tersedia: ' + e + '. Gunakan ketik kode.'; }
}
function tutupScan() {
  document.getElementById('modalScan').classList.remove('tampil');
  if (pemindai) { pemindai.stop().catch(() => {}); pemindai = null; }
}

/* ---------- kirim rak ---------- */
document.getElementById('btnKirim').addEventListener('click', () => {
  try {
    const status = Store.kirimRak(rakAktif);
    toast('Hasil rak ' + rakAktif + ' terkirim.' + (status === 'menunggu' ? ' Semua rak selesai — menunggu persetujuan.' : ''));
    render();
  } catch (e) { toast(e.message, true); }
});

render();
