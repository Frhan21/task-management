# 02 — Detail, ubah, dan hapus task

Status: resolved

## What to build

Membuka kartu menampilkan detail task yang bisa langsung diubah atau dihapus.

Blocked by: 01

## Acceptance criteria

- [x] Ubah dan hapus ditolak 403 untuk non-anggota; ID salah atau bukan UUID → 404.
- [x] Status tidak bisa diubah lewat endpoint ubah.
- [x] Penanggung jawab dan tenggat bisa dikosongkan kembali.
- [x] Pesan error tampil di field yang bersangkutan; hapus meminta konfirmasi.

## Comments

Status yang ikut terkirim ke endpoint ubah ditolak 400, bukan diabaikan. Dua orang yang mengubah task yang sama: simpanan terakhir yang menang.
