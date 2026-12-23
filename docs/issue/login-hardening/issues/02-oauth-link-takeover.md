# 02 — Penautan OAuth mengambil alih akun password

Status: resolved

## What to build

Saat akun password pertama kali ditautkan ke Google/GitHub, password dan sesi lamanya tidak berlaku
lagi. Halaman login menjelaskan cara masuk untuk akun yang sudah ditautkan.

Blocked by: —

## Acceptance criteria

- [x] Password lama ditolak setelah penautan.
- [x] Refresh token lama tidak bisa dipakai, dan pemakaiannya tidak mencabut sesi baru.
- [x] Penautan yang gagal tidak mengubah password maupun sesi.
- [x] User OAuth tanpa password tidak kehilangan sesi saat menautkan provider kedua.
- [x] Petunjuk login tampil untuk semua orang, tanpa bergantung pada email.

## Comments

Diuji integrasi lewat adapter, termasuk rollback. Batas yang diterima: sesi lama yang masih segar berlaku sampai idle 15 menitnya habis, dan login password yang tepat bersamaan dengan penautan bisa menyisakan satu sesi. Login Google/GitHub sungguhan belum dicoba manual.
