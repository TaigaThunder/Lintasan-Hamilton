function buatGraf(sisi) {
  const graf = {};
  sisi.forEach(({ asal, tujuan, jarak }) => {
    (graf[asal] ||= new Map()).set(tujuan, jarak);
    (graf[tujuan] ||= new Map()).set(asal, jarak);
  });
  return graf;
}

function hitungBobot(graf, rute) {
  let total = 0;
  for (let i = 0; i < rute.length - 1; i++) total += graf[rute[i]].get(rute[i + 1]);
  return total;
}

function cariHamilton(graf, awal) {
  const jumlah = Object.keys(graf).length;
  const dikunjungi = new Set([awal]);
  const rute = [awal];
  const lintasan = [];
  const sirkuit = [];

  (function telusuri(kota) {
    if (rute.length === jumlah) {
      lintasan.push({ rute: [...rute], bobot: hitungBobot(graf, rute) });
      if (graf[kota].has(awal)) {
        const tutup = [...rute, awal];
        sirkuit.push({ rute: tutup, bobot: hitungBobot(graf, tutup) });
      }
      return;
    }
    for (const tetangga of graf[kota].keys()) {
      if (dikunjungi.has(tetangga)) continue;
      dikunjungi.add(tetangga);
      rute.push(tetangga);
      telusuri(tetangga);
      rute.pop();
      dikunjungi.delete(tetangga);
    }
  })(awal);

  const urut = (a, b) => a.bobot - b.bobot;
  return { lintasan: lintasan.sort(urut), sirkuit: sirkuit.sort(urut) };
}

function periksaRute(graf, rute) {
  const semua = Object.keys(graf);
  if (rute.length < 2) {
    return { jenis: 'bukan', bobot: 0, cek: [{ ok: false, teks: 'Rute masih kosong atau terlalu pendek' }] };
  }
  const tutup = rute.length > 2 && rute[0] === rute[rute.length - 1];
  const inti = tutup ? rute.slice(0, -1) : rute;
  const putus = [];
  for (let i = 0; i < rute.length - 1; i++) {
    if (!graf[rute[i]].has(rute[i + 1])) putus.push(`${rute[i]}–${rute[i + 1]}`);
  }
  const ulang = [...new Set(inti.filter((k, i) => inti.indexOf(k) !== i))];
  const belum = semua.filter(k => !inti.includes(k));
  const sah = !putus.length && !ulang.length && !belum.length;
  const cek = [
    { ok: !putus.length, teks: putus.length ? `Jalur tidak ada: ${putus.join(', ')}` : 'Semua jalur antarkota ada' },
    { ok: !belum.length, teks: belum.length ? `${belum.length} kota belum dikunjungi: ${belum.join(', ')}` : `Semua ${semua.length} kota dikunjungi` },
    { ok: !ulang.length, teks: ulang.length ? `Kota diulang: ${ulang.join(', ')}` : 'Tidak ada kota yang diulang' }
  ];
  if (tutup) cek.push({ ok: true, teks: `Berakhir di kota awal (${rute[0]})` });
  else if (sah) {
    const bisa = graf[inti[inti.length - 1]].has(inti[0]);
    cek.push({ ok: null, teks: bisa ? 'Belum kembali ke kota awal, tetapi masih bisa ditutup menjadi sirkuit' : 'Tidak kembali ke kota awal, jadi bukan sirkuit' });
  }
  const jenis = !sah ? 'bukan' : tutup ? 'sirkuit' : 'lintasan';
  return { jenis, cek, bobot: putus.length ? null : hitungBobot(graf, rute) };
}

if (typeof module !== 'undefined') module.exports = { buatGraf, hitungBobot, cariHamilton, periksaRute };
