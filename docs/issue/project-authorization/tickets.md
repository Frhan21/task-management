# Tickets — Project Service + Authorization

## T-01 — Actor dan policy

- [x] `requireActor()` membaca sesi lalu role/permission terbaru dari DB.
- [x] `assertPermission()` dan `assertProjectAccess()` menegakkan 401/403/404.
- [x] Unit test Admin bypass, anggota, non-anggota, dan owner-only.

## T-02 — Project service dan repository

Blocked by: T-01

- [x] Create project + membership OWNER dalam transaksi.
- [x] List project difilter keanggotaan; Admin melihat semua.
- [x] Detail/update/delete dengan DTO dan policy yang sesuai.
- [x] Query lama tanpa filter dihapus.

## T-03 — Anggota project

Blocked by: T-01

- [x] Tambah anggota via email terdaftar; duplikat dan race unik → 409.
- [x] Hapus anggota; target OWNER → 403.
- [x] Integrasi akses berubah setelah tambah/hapus anggota.

## T-04 — Route dan verifikasi

Blocked by: T-02, T-03

- [x] Route tipis untuk semua endpoint project/members.
- [x] Zod dan malformed JSON → 400.
- [x] `typecheck`, `lint`, `test` hijau; ROADMAP diperbarui sesuai hasil.
