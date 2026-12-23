# 03 — Hapus lampiran dan bersihkan file

Status: resolved

## What to build

Pengunggah, owner, atau Admin menghapus lampiran; menghapus task atau project ikut menghapus filenya.

Blocked by: 01

## Acceptance criteria

- [x] Anggota lain → 403 dan tidak melihat tombol hapus.
- [x] Hapus lampiran, task, dan project menghapus file terkait di Cloudinary.
- [x] Kegagalan Cloudinary tidak membatalkan penghapusan.

## Comments

SDK Cloudinary menaruh `api_key:api_secret` di objek error Admin API. Log hanya mencatat pesannya, dan
`hide_sensitive` diaktifkan. Timeout bawaan Admin API tidak memutus request, jadi dibatasi 5 detik di kode kita.
