# 07 — Kelola anggota project

Status: resolved

## What to build

Owner/Admin menambah anggota via email dan menghapus anggota.

Blocked by: 06

## Acceptance criteria

- [x] Email belum terdaftar dan anggota duplikat tampil di field email.
- [x] Baris Owner tidak punya tombol hapus.
- [x] Anggota yang dihapus kehilangan akses dan assignee task-nya dikosongkan.

## Comments

Penghapusan anggota dan pengosongan assignee berjalan dalam satu transaksi.
