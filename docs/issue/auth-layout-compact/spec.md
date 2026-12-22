# Panel auth stabil dan form ringkas

Pada `/login` dan `/register`, tinggi form tidak boleh mengubah batas panel tinta
atau posisi marka, judul, dan preview papan. Pertahankan palet, isi papan, URL,
dan alur autentikasi. Form memakai lebar dan titik awal yang sama, tombol
provider berdampingan saat cukup ruang, dan field registrasi berpasangan pada
ruang yang cukup. Pada layar kecil form tetap satu kolom dan dapat digulir.

Seam yang disepakati: browser untuk geometri, jangkauan tombol, dan navigasi
keyboard; tes komponen auth untuk perilaku form yang sudah ada.
