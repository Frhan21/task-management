# 01 — Token & primitif

Status: resolved

## What to build

Token warna light/dark baru, font Geist, dan primitif UI (button, input, card, dialog, dsb.) sesuai dunia visual "Hijau Bersih".

Blocked by: —

## Acceptance criteria

- [x] Ground abu terang, kartu putih, primary hijau hutan; dark mode setara.
- [x] Token status & prioritas baru, kontras tinta ≥ 4.5:1 (`bun scripts/contrast.ts`).
- [x] Geist + Geist Mono menggantikan Bricolage/Hanken/JetBrains; `font-heading` tetap jalan.
- [x] Input berbentuk kotak membulat, bukan garis bawah.

## Comments

Token light/dark ditulis ulang di `globals.css` (termasuk `--hero*`, `.hatch`, `.hero-surface`); `bun scripts/contrast.ts` lolos 20 pasangan di dua mode. Geist + Geist Mono menggantikan tiga font lama; `--font-heading` jadi alias. Input/Select/Textarea berbentuk kotak `rounded-xl`; label form sentence case.
