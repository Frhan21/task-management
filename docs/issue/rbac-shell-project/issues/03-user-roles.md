# 03 — Admin melihat user dan mengubah role

Status: resolved

## What to build

Admin membuka pengaturan, melihat daftar user, dan mengubah role.

Blocked by: 02

## Acceptance criteria

- [x] Member mendapat 403 dari API dan halaman menampilkan Tidak punya akses.
- [x] Mengubah role diri sendiri ditolak 403.
- [x] Role baru berlaku pada request berikutnya.
- [x] State loading, error, dan kosong tersedia.

## Comments

Perubahan role mengunci kedua baris user dan mengecek ulang hak actor, sehingga dua Admin yang saling menurunkan bersamaan tidak menyisakan nol Admin.
