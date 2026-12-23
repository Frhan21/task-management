# 01 — Panel auth stabil saat berganti form

Status: resolved

## What to build

Pisahkan ukuran panel tinta dari tinggi form, rapatkan komposisi form tanpa
mengecilkan target sentuh, dan pertahankan fokus setelah transisi.

Blocked by: —

## Acceptance criteria

- [x] Panel kiri tidak bergerak ketika berganti antara login dan register.
- [x] Tombol daftar terlihat di desktop tanpa scroll pada viewport 1375×730.
- [x] Mobile tetap satu kolom tanpa overflow horizontal; tombol dapat dijangkau.
- [x] Fokus keyboard menuju judul form baru; dark mode dan reduced motion tetap berjalan.

## Comments

Chromium memverifikasi posisi panel dan preview sebelum/sesudah pergantian,
tombol submit, navigasi keyboard, dan reduced motion. Screenshot desktop/mobile,
dark mode, dan validasi ditinjau. Typecheck, lint, dan 12 tes komponen auth lulus.
