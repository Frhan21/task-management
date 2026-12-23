# 06 — Detail project dan papan baca-saja

Status: resolved

## What to build

Anggota membuka project, melihat anggota dan task per status; Owner/Admin mengubah atau menghapus project.

Blocked by: 05

## Acceptance criteria

- [x] Papan menampilkan empat kolom dan bisa di-scroll horizontal di mobile.
- [x] Non-anggota melihat Tidak punya akses; ID salah atau bukan UUID melihat Tidak ditemukan.
- [x] Tombol kelola hanya tampil untuk Owner/Admin.

## Comments

Gangguan saat refresh latar belakang tidak mengganti data yang sudah tampil. Pada koneksi lokal ke Neon (~270 ms per query) API detail sekitar 2,2 detik; ukur ulang target PRD < 2 detik setelah deploy.
