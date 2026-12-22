# Project Service + Authorization

Status: resolved

## Tujuan

Menutup akses data project di server: identitas berasal dari sesi Auth.js, role dan permission dibaca ulang dari DB, dan setiap operasi project memeriksa keanggotaan.

## Keputusan

- Actor dibuat oleh `requireActor()` di route lalu dikirim ke service.
- Permission `project:create` diperlukan untuk membuat project; `project:manage` adalah bypass Admin sistem.
- Owner project atau Admin boleh mengubah/menghapus project dan mengelola anggota.
- Project tidak ditemukan → 404; non-anggota → 403.
- Pembuat project otomatis menjadi `OWNER` dalam satu transaksi.
- Anggota ditambah melalui email terdaftar dengan role `MEMBER`; duplikat → 409.
- `OWNER` tidak dapat dihapus dari anggota project.
- Admin melihat semua project; user lain hanya project yang diikuti.
- Hapus project memakai cascade DB. Pembersihan Cloudinary menunggu P8.
- Tidak termasuk: self-leave, transfer owner, UI project, dan task API P7.

## Endpoint

- `GET/POST /api/v1/projects`
- `GET/PATCH/DELETE /api/v1/projects/{projectId}`
- `POST /api/v1/projects/{projectId}/members`
- `DELETE /api/v1/projects/{projectId}/members/{userId}`

Semua response memakai envelope API dan DTO; model Prisma atau `passwordHash` tidak keluar ke client.

## Verifikasi

Unit test untuk policy dan service, integrasi DB dengan prefix `test_project_`, lalu `typecheck`, `lint`, dan `test`.
