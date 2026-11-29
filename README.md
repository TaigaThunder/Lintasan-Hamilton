# Lintasan dan Sirkuit Hamilton: 20 Kota di Jawa

Jalankan: `python -m http.server 8000`, buka http://localhost:8000

- Simpul: 20 kota. Sisi: 36 jalur (35 data awal + Jember-Malang). Rute Hamilton memakai 29 jalur langsung.
- Titik awal tetap: Jakarta.
- Bobot: angka jarak (km) di `js/data.js`.
- Algoritma: backtracking (DFS) di `js/hamilton.js`.
- Garis jalan: OSRM (hanya tampilan, tidak mengubah bobot).
