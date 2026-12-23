# 04 — Cari dan filter

Status: resolved

## What to build

Papan bisa dipersempit dengan kata kunci, penanggung jawab, prioritas, dan status.

Blocked by: 01

## Acceptance criteria

- [x] Pencarian mencakup judul dan deskripsi, tanpa membedakan huruf besar; `%` dan `_` dicari
      apa adanya.
- [x] Filter bisa digabung, termasuk "tanpa penanggung jawab".
- [x] Filter tersimpan di URL, bertahan setelah reload, dan bisa direset.
- [x] Hasil kosong menampilkan "Tidak ada task yang cocok", berbeda dari project tanpa task.
- [x] Nilai filter tidak valid → 400 di API dan diabaikan di URL halaman.

## Comments

Review menemukan reset dari hasil kosong sempat menampilkan state project kosong; diperbaiki dengan test.
