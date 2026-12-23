# CRUD task dan papan interaktif (P7)

Status: resolved

## Problem Statement

Papan project hanya bisa dibaca. Anggota tidak bisa membuat, mengubah, memindahkan, atau mencari
task, sehingga status pekerjaan harus ditanyakan ke orangnya (PRD §2).

## Solution

Anggota membuat dan mengubah task dari papan, memindahkannya dengan drag, tombol, atau menu, lalu
mempersempit papan dengan pencarian dan filter yang bisa dibagikan lewat tautan.

## User Stories

1. Sebagai anggota, saya ingin membuat task dengan judul, deskripsi, penanggung jawab, prioritas,
   dan tenggat.
2. Sebagai anggota, saya ingin membuat task tanpa penanggung jawab.
3. Sebagai anggota, saya ingin membuka kartu untuk membaca deskripsi lengkapnya.
4. Sebagai anggota, saya ingin mengubah dan menghapus task mana pun di project saya.
5. Sebagai anggota, saya ingin menggeser kartu ke status berikutnya.
6. Sebagai pengguna keyboard atau layar sentuh, saya ingin memindahkan kartu tanpa drag.
7. Sebagai anggota, saya ingin tahu status mana yang boleh dituju.
8. Sebagai Admin, saya ingin memindahkan task ke status mana pun.
9. Sebagai anggota, saya ingin diberi tahu bila orang lain sudah memindahkan kartu yang sama.
10. Sebagai anggota, saya ingin mencari task dan memfilternya menurut penanggung jawab, prioritas,
    dan status.
11. Sebagai anggota, saya ingin membagikan tautan papan yang sudah difilter.
12. Sebagai non-anggota, saya tidak bisa membaca atau mengubah task project itu.

## Implementation Decisions

- Transisi (Admin sistem bebas):

  | Dari | Boleh ke |
  | --- | --- |
  | To Do | In Progress |
  | In Progress | To Do, In Review, Done |
  | In Review | To Do, In Progress, Done |
  | Done | To Do, In Progress, In Review |

- Satu aturan transisi dipakai server dan UI. "Admin sistem" = pemilik permission `project:manage`.
- Menulis task butuh `task:manage` dan keanggotaan project; membaca cukup keanggotaan.
- Pindah status mengirim status asal yang dilihat pengguna. Bila sudah berubah → 409.
- Ubah task tidak menerima status; status hanya lewat endpoint-nya sendiri.
- Task baru masuk To Do. Task baru dan yang dipindah masuk urutan terakhir kolom.
- Papan memuat task lewat endpoint sendiri; detail project tidak lagi membawa daftar task.
- Filter dijalankan di server dan disimpan di URL.
- Drag memakai `@dnd-kit/core`; jalur keyboard adalah tombol dan menu di kartu, bukan mode drag
  keyboard, agar hanya ada satu cara yang perlu dipelajari.
- Tidak ada migrasi.

## Testing Decisions

Service (unit + integrasi DB), komponen dengan API palsu, dan satu alur Playwright. Yang diuji
adalah hasil yang terlihat, bukan pemanggilan internal.

## Out of Scope

Lampiran (P8), pagination dan dashboard (P9), urutan kartu di dalam kolom, riwayat transisi.
