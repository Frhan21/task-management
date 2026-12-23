# 01 — `callbackUrl` hanya ke origin sendiri

Status: resolved

## What to build

Setelah login atau daftar, pengguna hanya bisa diarahkan ke halaman aplikasi ini.

Blocked by: —

## Acceptance criteria

- [x] `//situs-lain`, `/\situs-lain`, `javascript:`, dan URL absolut asing → `/dashboard`.
- [x] `/projects/abc?x=1` dan URL absolut origin sendiri tetap menuju halaman itu.

## Comments

URL di-resolve terhadap origin; juga menolak `/.//situs-lain` dan sisipan tab. Diuji unit.
