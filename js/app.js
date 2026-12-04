const $ = id => document.getElementById(id);
let semuaSisi, graf, hasil, daftar = [], pilihan = 0, langkah = 0, timer = null;
const awal = 'Jakarta';
let mode = 'sirkuit';

const aktif = () => daftar[pilihan];

function segarkanGraf() {
  const r = aktif();
  const tampil = r && $('cRute').checked;
  gambarSVG(semuaSisi, tampil ? r.rute : null, tampil ? langkah : 0, mode === 'sirkuit');
  const s = $('svgGraf').classList;
  s.toggle('tanpa-bobot', !$('cBobot').checked);
  s.toggle('tanpa-nama', !$('cNama').checked);
  s.toggle('tanpa-sisi', !$('cSisi').checked);
}

function gambar() {
  segarkanGraf();
  const r = aktif();
  if (!r) { lapisRute.clearLayers(); $('langkahInfo').textContent = ''; return; }
  gambarRute(r.rute, langkah);
  $('langkahInfo').textContent = `Langkah ${langkah} / ${r.rute.length - 1}`;
}

function jeda() { clearInterval(timer); timer = null; $('putar').textContent = 'Putar'; }

function maju() {
  if (!aktif() || langkah >= aktif().rute.length - 1) return jeda();
  langkah++;
  gambar();
}

function putar() {
  if (!aktif()) return;
  if (langkah >= aktif().rute.length - 1) langkah = 0;
  clearInterval(timer);
  timer = setInterval(maju, 1100 - $('cepat').value * 100);
  $('putar').textContent = 'Jeda';
}

function pilih(i) {
  jeda();
  pilihan = i;
  const r = aktif();
  langkah = r ? r.rute.length - 1 : 0;   
  let rincian = '';
  if (r) {
    const baris = r.rute.slice(1).map((k, j) =>
      `<li>${r.rute[j]} → ${k}: ${graf[r.rute[j]].get(k)} km</li>`).join('');
    rincian = `<p><b>Total bobot: ${r.bobot} km</b></p><p>${r.rute.join(' → ')}</p>
      <details><summary>Rincian perhitungan</summary><ol>${baris}</ol></details>`;
  }
  $('hasil').innerHTML = `
    ${rincian}`;
  $('cekRute').innerHTML = r ? htmlPeriksa(periksaRute(graf, r.rute)) : '<p class="redup">Tidak ada rute untuk diperiksa.</p>';
  [...$('alternatif').children].forEach((tr, j) => tr.classList.toggle('aktif', j === i));
  gambar();
}

// ===== Pemeriksa Hamilton =====
const NAMA_JENIS = { sirkuit: 'Sirkuit Hamilton', lintasan: 'Lintasan Hamilton (bukan sirkuit)', bukan: 'Bukan lintasan maupun sirkuit Hamilton' };

function htmlPeriksa(p) {
  const tanda = c => c.ok === null ? '•' : c.ok ? '✓' : '✗';
  const kelas = c => c.ok === null ? 'info' : c.ok ? 'ya' : 'tidak';
  return `<p class="lencana ${p.jenis}">${p.jenis === 'bukan' ? '✗' : '✓'} ${NAMA_JENIS[p.jenis]}</p>
    <ul class="pc-list">${p.cek.map(c => `<li class="${kelas(c)}">${tanda(c)} ${c.teks}</li>`).join('')}</ul>
    ${p.bobot ? `<p class="redup">Total bobot: <b>${p.bobot} km</b></p>` : ''}`;
}

function tampilVonisGraf() {
  const s = hasil.sirkuit.length > 0, l = hasil.lintasan.length > 0;
  $('vonisGraf').innerHTML = `<p class="lencana ${s ? 'sirkuit' : 'bukan'}">${s ? '✓ Graf ini PUNYA sirkuit Hamilton' : '✗ Graf ini TIDAK punya sirkuit Hamilton'}</p>
    <p class="redup">Dari ${awal}: ${hasil.lintasan.length} lintasan Hamilton, ${hasil.sirkuit.length / 2 | 0} sirkuit (tanpa arah). Lintasan Hamilton ${l ? 'ada' : 'tidak ada'}.</p>`;
}

let rutaSendiri = [];
function tampilRutaSendiri() {
  $('rutaSendiri').textContent = rutaSendiri.length ? rutaSendiri.join(' → ') : '(belum ada kota)';
}

function pasangPemeriksa() {
  $('chips').innerHTML = Object.keys(graf).sort().map(k => `<button data-k="${k}">${k}</button>`).join('');
  $('chips').onclick = e => {
    if (!e.target.dataset.k) return;
    rutaSendiri.push(e.target.dataset.k);
    $('hasilManual').innerHTML = '';
    tampilRutaSendiri();
  };
  $('mHapus').onclick = () => { rutaSendiri.pop(); $('hasilManual').innerHTML = ''; tampilRutaSendiri(); };
  $('mKosong').onclick = () => { rutaSendiri = []; $('hasilManual').innerHTML = ''; tampilRutaSendiri(); };
  $('mPeriksa').onclick = () => { $('hasilManual').innerHTML = htmlPeriksa(periksaRute(graf, rutaSendiri)); };
}

function hitung() {
  hasil = cariHamilton(graf, awal);
  tampilVonisGraf();
  daftar = hasil[mode];
  $('alternatif').innerHTML = daftar.slice(0, 5).map((r, i) =>
    `<tr><td>${i + 1}${i === 0 ? ' (terpendek)' : ''}</td><td>${r.bobot}</td><td>+${r.bobot - daftar[0].bobot}</td></tr>`
  ).join('') || '<tr><td colspan="3">Tidak ada rute</td></tr>';
  [...$('alternatif').children].forEach((tr, i) => tr.onclick = () => daftar[i] && pilih(i));
  $('mLintasan').className = mode === 'lintasan' ? 'utama' : '';
  $('mSirkuit').className = mode === 'sirkuit' ? 'utama' : '';
  pilih(0);
}

function pasangKontrol() {
  $('mLintasan').onclick = () => { mode = 'lintasan'; hitung(); };
  $('mSirkuit').onclick = () => { mode = 'sirkuit'; hitung(); };
  $('putar').onclick = () => timer ? jeda() : putar();
  $('langkah').onclick = () => {
    jeda();
    if (!aktif()) return;
    if (langkah >= aktif().rute.length - 1) { langkah = 0; gambar(); } else maju();
  };
  $('ulang').onclick = () => { jeda(); langkah = 0; gambar(); };
  $('cepat').oninput = () => timer && putar();
  const lapis = { cBobot: lapisBobot, cSisi: lapisSisi, cRute: lapisRute };
  Object.entries(lapis).forEach(([id, l]) => $(id).onchange = e => { e.target.checked ? l.addTo(map) : l.remove(); segarkanGraf(); });
  $('cNama').onchange = e => { tampilNama(e.target.checked); segarkanGraf(); };
  const tampilan = graf => {
    $('svgGraf').toggleAttribute('hidden', !graf);
    $('map').hidden = graf;
    $('tGraf').className = graf ? 'utama' : '';
    $('tPeta').className = graf ? '' : 'utama';
    if (!graf) map.invalidateSize();
  };
  $('tPeta').onclick = () => tampilan(false);
  $('tGraf').onclick = () => tampilan(true);
  pasangZoom($('svgGraf'));
  $('tPanel').onclick = () => {
    const tutup = document.body.classList.toggle('tanpa-panel');
    $('tPanel').textContent = tutup ? 'Tampilkan panel' : 'Sembunyikan panel';
  };
}

async function mulai() {
  const sisi = DATA_JALUR.map(([asal, tujuan, jarak]) => ({ asal, tujuan, jarak }));
  semuaSisi = sisi;
  graf = buatGraf(sisi.filter(s => !TIDAK_LANGSUNG.includes([s.asal, s.tujuan].sort().join('|'))));
  const kota = Object.keys(graf).sort();
  $('simpul').innerHTML = '<ol>' + kota.map(k => `<li>${k} (derajat ${graf[k].size})</li>`).join('') + '</ol>';
  $('sisi').innerHTML = '<ol>' + sisi.map(s => `<li>${s.asal} – ${s.tujuan}: ${s.jarak} km</li>`).join('') + '</ol>';
  gambarGraf(sisi);
  pasangKontrol();
  pasangPemeriksa();
  hitung();
  await muatJalan(sisi, t => $('status').textContent = t, gambar);
}

mulai().catch(err => $('status').textContent = 'Gagal memuat: ' + err.message);
