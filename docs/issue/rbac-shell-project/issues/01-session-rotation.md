# 01 — Sesi tetap hidup saat dashboard memanggil API

Status: resolved

## What to build

Pengguna aktif tidak ter-logout setelah sesi 15 menit dirotasi lewat panggilan API.

Blocked by: —

## Acceptance criteria

- [x] Setelah masa sesi lewat, panggilan API dan request >30 detik sesudahnya tetap berhasil.
- [x] Request paralel yang kalah race tidak menimpa cookie baru.
- [x] Replay di luar grace tetap mencabut semua sesi.
- [x] Logout tetap mencabut refresh token.

## Comments

Cookie sesi hanya dikirim saat token dirotasi. Diuji unit, E2E (request paralel), dan manual: request 33 detik setelah rotasi tetap 200. Batas yang diterima: logout di satu tab tepat saat tab lain merotasi token masih bisa menyisakan sesi; menutupnya butuh kolom family token.
