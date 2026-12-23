# 05 — Tabel "Task saya"

Status: resolved

## What to build

`GET /api/v1/me/tasks?page&pageSize` + tabel TanStack Table v8 dengan paginasi server-side di dashboard.

Blocked by: 04

## Acceptance criteria

- [x] Hanya task yang di-assign ke user dan berada di project yang ia ikuti.
- [x] Query divalidasi zod; pageSize dibatasi.
- [x] Tabel: judul, project, status (ikon + label), prioritas, tenggat; navigasi halaman.
- [x] Test integrasi paginasi + test komponen tabel.

## Comments

`GET /api/v1/me/tasks?page&pageSize` (zod, pageSize ≤ 50), TanStack Table v8.21 dengan `manualPagination`; halaman di luar jangkauan kembali ke halaman terakhir. Test integrasi paginasi + test komponen navigasi halaman.
