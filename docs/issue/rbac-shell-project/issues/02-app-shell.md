# 02 — Shell responsif dan logout

Status: resolved

## What to build

Pengguna yang login melihat sidebar, topbar, dan dashboard minimal, bisa mengganti tema, dan logout.

Blocked by: 01

## Acceptance criteria

- [x] Sidebar 240px di desktop; drawer di <1024px dengan fokus terkurung dan ESC menutup.
- [x] Item aktif memakai aria-current; menu Pengaturan hanya untuk pemilik user:manage.
- [x] GET /api/v1/me mengembalikan profil dan permission.
- [x] Tema bisa diganti; logout mencabut refresh token.
- [x] Sesi mati berakhir di /login tanpa redirect berputar.

## Comments

Logout menunggu request berjalan (maks. 3 detik) agar cookie hasil rotasi tidak menghidupkan sesi lagi.
