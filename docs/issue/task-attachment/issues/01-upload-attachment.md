# 01 — Unggah lampiran

Status: resolved

## What to build

Anggota mengunggah file dari Detail task; daftar dan jumlah di kartu ikut berubah.

Blocked by: —

## Acceptance criteria

- [x] PDF, PNG, JPG, dan DOCX sampai 2 MB bisa diunggah.
- [x] File > 2 MB → 413; tipe atau isi yang tidak cocok → 400; lampiran ke-11 → 409.
- [x] Non-anggota → 403.
- [x] Bila metadata gagal disimpan, file yang terlanjur diunggah dihapus.

## Comments

Metadata lampiran ikut di daftar task, jadi papan dan detail tetap satu request.
