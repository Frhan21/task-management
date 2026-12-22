# 02 — Form utama dahulu di viewport sempit

Status: resolved

## What to build

Pindahkan bagian Google/GitHub setelah tombol masuk atau daftar di kedua rute.
Pertahankan mode satu kolom jika layar terlalu sempit atau pendek untuk
panel dekoratif dan form sekaligus.

Blocked by: 01

## Acceptance criteria

- [x] Tombol utama mendahului kedua opsi OAuth secara visual dan dalam DOM.
- [x] Pada 320–520px dan jendela desktop pendek, tidak ada scroll horizontal.
- [x] Panel desktop tetap stabil saat berganti form. Provider tetap nonaktif.

## Comments

Empat tes Chromium lulus, termasuk resize saat form berisi data. Screenshot
320–1440px dan mode gelap ditinjau; typecheck, lint, dan 12 tes komponen lulus.
