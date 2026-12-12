/* Komponen antarmuka bersama: toast, topbar, penjaga sesi */
function toast(pesan, galat) {
  const t = document.createElement('div');
  t.className = 'toast' + (galat ? ' galat' : '');
  t.textContent = pesan;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

function sesiWajib(peran) {
  const s = Store.sesi();
  if (!s || (peran && s.peran !== peran)) { location.href = 'index.html'; return null; }
  return s;
}

function pasangTopbar(sesi) {
  const bar = document.createElement('div');
  bar.className = 'topbar';
  bar.innerHTML = `
    <div class="merek">KOPPINDRA <small>Stock Opname Digital — demo</small></div>
    <div class="spacer"></div>
    <div class="pengguna"><b>${sesi.nama}</b><small>${sesi.label}</small></div>
    <button class="btn btn-kecil btn-putih" id="btnKeluar">Keluar</button>`;
  document.body.prepend(bar);
  document.getElementById('btnKeluar').addEventListener('click', () => { Store.logout(); location.href = 'index.html'; });
}

const fmt = (n) => Store.rupiah(n);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
