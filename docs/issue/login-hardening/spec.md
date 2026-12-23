# Tutup dua celah keamanan login (P3)

Status: resolved

## Problem Statement

Tautan login buatan orang lain bisa mengirim pengguna ke situs asing setelah masuk. Selain itu,
siapa pun bisa mendaftar memakai email orang lain (email tidak diverifikasi); saat pemilik email
kemudian masuk lewat Google/GitHub, pendaftar pertama tetap punya akses ke akun yang sama.

## Solution

Tujuan setelah login dibatasi ke aplikasi ini. Saat akun password pertama kali ditautkan ke
Google/GitHub, password lama dihapus dan semua sesinya diakhiri, sehingga hanya pemilik email yang
memegang akun.

## User Stories

1. Sebagai pengguna, saya ingin selalu berakhir di aplikasi ini setelah login, dari tautan mana pun.
2. Sebagai pengguna, saya ingin kembali ke halaman yang saya tuju sebelum diminta login.
3. Sebagai pemilik email, saya ingin menjadi satu-satunya yang bisa memakai akun atas email saya.
4. Sebagai pengguna yang sudah menautkan Google/GitHub, saya ingin tahu cara masuk yang benar.

## Implementation Decisions

- `callbackUrl` di-resolve terhadap origin halaman; origin lain diganti `/dashboard`.
- Penautan, penghapusan password, dan penghapusan refresh token terjadi dalam satu transaksi.
- Refresh token lama **dihapus**, bukan ditandai revoked: token revoked yang dipakai ulang dianggap
  replay dan mencabut semua sesi, sehingga perangkat lama bisa mengeluarkan pemilik yang sah.
- User yang dibuat dari OAuth tidak punya password, jadi penautannya tidak menyentuh sesi.
- Petunjuk di halaman login bersifat statis agar tidak membocorkan email mana yang terdaftar.
- Tidak ada migrasi.

## Testing Decisions

Unit untuk pembatasan tujuan; integrasi DB lewat adapter untuk penautan dan rollback; komponen
untuk petunjuk login.

## Out of Scope

Verifikasi email, reset password, dan akun yang sudah tertaut sebelum perbaikan ini.

## Further Notes

Sesi lama yang masih segar tetap berlaku sampai masa idle 15 menitnya habis, karena JWT tidak
diperiksa ke DB sebelum itu.
