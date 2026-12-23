# Spec — UI refresh "Hijau Bersih" + Dashboard P9

## Masalah

Tema "Buku Kerja Tim" (kertas krem, sidebar tinta gelap, field bergaris bawah, Bricolage/Hanken)
terasa kurang modern. Dashboard masih empty state.

## Keputusan

1. Reskin semua layar + bangun dashboard P9 dengan data asli.
2. Ground abu-abu terang, panel putih radius 20px, hijau hutan sebagai satu-satunya warna brand.
3. Status: To Do netral, In Progress amber, In Review biru, Done hijau — selalu dengan ikon + label.
4. Font: Geist + Geist Mono (`next/font/google`).
5. Light + dark mode dipertahankan.

## Dashboard

- `GET /api/v1/dashboard/summary` → jumlah task per status, total project, lewat tenggat,
  histogram tenggat 7 hari ke depan, 5 task dengan tenggat terdekat. Data dibatasi
  keanggotaan project di query (`project:manage` melihat semua).
- `GET /api/v1/me/tasks?page&pageSize` → task yang di-assign ke user, paginasi server-side,
  ditampilkan dengan TanStack Table v8 (`manualPagination`).
- Tidak ada klaim karangan (mis. "naik dari bulan lalu"); setiap sublabel berasal dari data.

## Seam testing

- Integrasi service dashboard (DB asli, pola test project-service).
- Komponen dashboard (render, empty, tabel) via Vitest + RTL.
- Lint + typecheck + build + e2e smoke untuk reskin.

## Di luar cakupan

Search topbar (tetap item P9 terpisah), notifikasi, time tracker, reminder.

## Amandemen saat implementasi (2026-12-23)

- **Panel "Project"** ditambahkan di kolom kanan dashboard (5 project terbaru + tombol "Baru"),
  sesuai referensi dan supaya kolom kanan tidak kosong.
- **Panah ke /projects hanya di kartu Total.** Empat tautan identik akan berisik bagi pembaca
  layar; tiga kartu status memakai `StatusBadge`.
- **Grafik tenggat tanpa tooltip.** Angka per hari ditulis di atas setiap pil dan tersedia
  sebagai teks sr-only. Ini lebih mudah diakses daripada tooltip hover.
- **Grup sidebar "Menu" / "Admin"**, bukan "Menu" / "Umum", karena grup kedua hanya berisi
  menu Admin.
- **Radius panel `rounded-2xl` (±25px)**, bukan 20px. Nilai ini dipertahankan setelah review
  visual; DESIGN.md mencatat nilai sebenarnya.
- **"Berjalan" di progress berwarna amber**, bukan hijau tua, agar bisa dibedakan dari "Selesai"
  tanpa bergantung pada gelap-terang hijau.
- Label prioritas tetap `LOW/MEDIUM/HIGH`, sesuai istilah produk di PRODUCT.md §Terminology.
