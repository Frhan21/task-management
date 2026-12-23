# Lampiran task (P8)

Status: resolved

## Problem Statement

Dokumen dan gambar pendukung task tersebar di luar aplikasi, sehingga anggota harus mencarinya
di chat atau email.

## Solution

Anggota melampirkan file dari Detail task, membukanya dari sana, dan menghapusnya bila tidak perlu.
Hanya anggota project yang bisa membuka file.

## User Stories

1. Sebagai anggota, saya ingin melampirkan PDF, PNG, JPG, atau DOCX ke task.
2. Sebagai anggota, saya ingin melihat jumlah lampiran di kartu.
3. Sebagai anggota, saya ingin melihat PDF dan gambar di modal tanpa meninggalkan task, dan
   mengunduh DOCX.
4. Sebagai pengunggah, owner project, atau Admin, saya ingin menghapus lampiran.
5. Sebagai non-anggota, saya tidak bisa membuka lampiran project itu.
6. Sebagai anggota, saya ingin tahu alasan sebuah file ditolak.

## Implementation Decisions

- Unggah hanya dari Detail task. Lampiran langsung tersimpan, terpisah dari tombol Simpan.
- Maksimal 2 MB per file (413) dan 10 lampiran per task (409).
- Tipe ditentukan dari isi file dan harus cocok dengan ekstensinya; MIME dari client diabaikan.
- File disimpan di Cloudinary sebagai `raw` + `authenticated` untuk semua tipe.
- Isi file dialirkan lewat API kita setelah cek akses; URL Cloudinary tidak pernah dikirim ke client.
- PDF dan gambar tampil di modal dengan penampil bawaan browser; tautan "Buka di tab baru" menjadi
  jalan lain, terutama di ponsel. DOCX diunduh, karena menampilkannya butuh library konversi.
- Mengunggah butuh `task:manage` dan akses project; membuka cukup akses project.
- Data DB dihapus dulu, lalu file. Kegagalan Cloudinary dicatat di log dan tidak membatalkan request.
- Daftar task membawa metadata lampiran, jadi papan dan detail cukup satu request.
- Tidak ada migrasi.

Batas yang diterima: dua unggahan bersamaan bisa menghasilkan lampiran ke-11, dan unggahan tepat
saat task atau project dihapus bisa menyisakan file di Cloudinary.

## Testing Decisions

Unit untuk pengenalan file; integrasi DB dengan storage palsu; komponen dengan API palsu; satu alur
Playwright ke Cloudinary asli.

## Out of Scope

Unggah saat membuat task, thumbnail, foto profil, pemindaian virus, pembersihan file yatim terjadwal.
