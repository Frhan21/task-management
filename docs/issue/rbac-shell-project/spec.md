# RBAC user, shell aplikasi, dan UI project (P4–P6)

Status: resolved

## Problem Statement

Setelah login, pengguna tidak punya halaman untuk dituju: dashboard, project, dan pengaturan
belum ada, meski API project sudah siap. Admin juga belum bisa mengelola user. Selain itu,
sesi yang dirotasi lewat panggilan API kehilangan cookie barunya, sehingga pengguna aktif akan
ter-logout tak lama setelah menit ke-15.

## Solution

Shell responsif dengan navigasi dan logout, halaman pengaturan untuk Admin, serta halaman
daftar dan detail project lengkap dengan kelola anggota. Rotasi sesi dibuat aman lebih dulu.

## User Stories

1. Sebagai pengguna, saya ingin tetap masuk selama aktif, agar pekerjaan tidak terputus.
2. Sebagai pengguna, saya ingin berpindah halaman lewat sidebar atau drawer di layar kecil.
3. Sebagai pengguna, saya ingin mengganti tema dan logout dari topbar.
4. Sebagai Admin, saya ingin melihat semua user dan mengubah role mereka.
5. Sebagai Admin, saya ingin menghapus user tanpa kehilangan project dan task tim.
6. Sebagai Member, saya ditolak dengan jelas saat membuka pengaturan user.
7. Sebagai pengguna, saya ingin membuat project dan langsung melihatnya di daftar.
8. Sebagai anggota, saya ingin melihat anggota dan task project per status.
9. Sebagai Owner/Admin, saya ingin mengubah dan menghapus project.
10. Sebagai Owner/Admin, saya ingin menambah anggota via email dan menghapus anggota.
11. Sebagai non-anggota, saya tidak bisa melihat isi project.
12. Sebagai pengguna, saya melihat state loading, error, dan kosong yang jelas di setiap daftar.

## Implementation Decisions

- Rotasi refresh token hanya terjadi di proxy, satu-satunya tempat yang bisa menulis cookie ke
  browser. Pembacaan sesi di route dan Server Component hanya memverifikasi token.
- Request yang kalah race rotasi tidak mengirim cookie sesi.
- Kelola user butuh permission `user:manage`; role yang tersedia hanya Admin dan Member.
- Admin tidak bisa mengubah role atau menghapus dirinya sendiri.
- Hapus user: project, task buatan, dan lampiran dialihkan ke Admin penghapus; assignee
  dikosongkan; semuanya satu transaksi.
- Hapus anggota mengosongkan assignee task miliknya di project itu.
- Hak kelola project (`canManage`) dihitung server dan dikirim di detail project.
- ID yang bukan UUID diperlakukan sebagai tidak ditemukan (404).
- Topbar hanya berisi kontrol yang berfungsi; search menyusul di P9, notifikasi di luar v1.
- Papan di detail project baca-saja sampai P7.
- Sesi mati di client diakhiri dengan sign-out, bukan redirect, agar tidak berputar.
- Tidak ada perubahan skema.

## Testing Decisions

- Uji perilaku yang terlihat dari luar: hasil service, response, dan tampilan.
- Service: unit test dengan repository palsu, plus integrasi DB develop untuk transaksi.
- Komponen: React Testing Library. Alur lengkap: Playwright dengan akun seed.
- Data test berprefix `test_` dan dibersihkan setelahnya.

## Out of Scope

CRUD task dan drag-and-drop (P7), lampiran (P8), isi dashboard dan search (P9), audit axe penuh
(P10), transfer owner manual, keluar sendiri dari project.
