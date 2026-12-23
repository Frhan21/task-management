# 01 — Preview Kanban mengikuti referensi

Status: resolved

## What to build

Bedakan keempat lajur warna dari kartu, pertahankan urutan status, dan beri ruang
pada judul serta metadata kartu di setiap ukuran preview.

Blocked by: —

## Acceptance criteria

- [x] Empat lajur memakai token status; jumlah task berasal dari isi lajur.
- [x] Metadata dan badge tidak keluar dari kartu. Mode gelap tetap terbaca.
- [x] Di layar sempit preview tidak menggeser form auth atau menambah scroll horizontal.
- [x] Lulus tes komponen dan smoke test browser pada viewport yang disepakati.

## Comments

Typecheck, lint, dan 12 tes komponen auth lulus. Chromium memeriksa
1440/1280/1024/768/390px serta dark mode di 1440px. Tidak ada overflow
horizontal dan preview statis tidak menambah langkah Tab sebelum form.
