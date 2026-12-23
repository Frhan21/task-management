# 01 — Buat task dan tampil di papan

Status: resolved

## What to build

Anggota membuat task dari halaman project dan langsung melihatnya di lajur To Do.

Blocked by: —

## Acceptance criteria

- [x] Task dengan semua field, dan task tanpa penanggung jawab, bisa dibuat.
- [x] Penanggung jawab bukan anggota → 400 dengan pesan di field-nya.
- [x] Non-anggota → 403 saat membaca maupun membuat task.
- [x] Task baru berada di akhir To Do dan jumlah task project ikut berubah.
- [x] Papan punya state loading, error dengan coba lagi, dan kosong dengan ajakan membuat task.

## Comments

Daftar task punya endpoint sendiri; API detail project turun dari ±2,2 ke ±1,8 detik (lokal → Neon).
