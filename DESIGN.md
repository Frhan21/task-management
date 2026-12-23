---
name: Task Management
description: Ruang kerja tim yang bersih — ground abu terang, panel putih membulat, satu hijau hutan sebagai brand.
colors:
  ground: "oklch(0.965 0.004 155)"
  surface: "oklch(1 0 0)"
  ink: "oklch(0.2 0.012 160)"
  ink-soft: "oklch(0.48 0.012 160)"
  brand: "oklch(0.43 0.09 158)"
  brand-deep: "oklch(0.29 0.065 162)"
  brand-tint: "oklch(0.94 0.025 158)"
  rule: "oklch(0.91 0.005 158)"
  danger: "oklch(0.55 0.2 27)"
  status-todo: "oklch(0.94 0.006 158)"
  status-progress: "oklch(0.95 0.06 85)"
  status-review: "oklch(0.94 0.035 245)"
  status-done: "oklch(0.94 0.045 158)"
typography:
  display:
    fontFamily: "Geist, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  metric:
    fontFamily: "Geist, sans-serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Geist, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Geist, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Geist, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Geist, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1
  caption:
    fontFamily: "Geist, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.35
  mono:
    fontFamily: "Geist Mono, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  md: "11px"
  lg: "14px"
  xl: "20px"
  2xl: "25px"
  panel-auth: "28px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "40px"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "40px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "0 14px"
    height: "44px"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    padding: "20px"
  hero-card:
    backgroundColor: "{colors.brand-deep}"
    textColor: "#ffffff"
    rounded: "{rounded.2xl}"
    padding: "20px"
  status-chip:
    backgroundColor: "{colors.status-progress}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 10px"
    height: "28px"
  nav-item-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "0 12px"
    height: "44px"
---

# Task Management — Design System

## Overview

**Creative North Star: "Hijau Bersih" (Clean Green Workspace).**

Ruang kerja operasional yang tenang: ground abu terang dengan sedikit rona hijau, semua isi
di atas panel putih membulat (`rounded-2xl`, ±25px), dan **satu** warna brand, hijau hutan, yang menandai aksi
utama, item aktif, dan kartu sorotan. Arah ini dipilih user lewat referensi dashboard bergaya
"Donezo" (2026-12-23) dan menggantikan tema kertas krem "Buku Kerja Tim".

Mode impeccable: **Operate**. Pengguna membuka aplikasi setiap hari di desktop, jadi yang
diutamakan adalah keterbacaan cepat. Ekspresi brand muncul di detail yang presisi, bukan
dekorasi.

**Key Characteristics:**

- Ground abu terang, panel putih; dark mode memakai ground hijau-hitam dan panel satu tingkat lebih terang.
- Satu hijau brand. Warna status (netral, amber, biru, hijau) hanya muncul di chip dan ikon status.
- Satu keluarga font (Geist) dengan angka tabular untuk statistik; Geist Mono untuk id/kode.
- Satu-satunya gradien: cahaya radial lembut di kartu sorotan (`.hero-surface`).
- Porsi kosong atau "belum" di chart ditandai **arsir** (`.hatch`), bukan hanya warna yang lebih pucat.

## Colors

| Peran | Token | Light | Dark |
| --- | --- | --- | --- |
| Ground | `--background` | `oklch(0.965 0.004 155)` | `oklch(0.17 0.01 158)` |
| Panel | `--card` | `oklch(1 0 0)` | `oklch(0.21 0.01 158)` |
| Teks | `--foreground` | `oklch(0.2 0.012 160)` | `oklch(0.95 0.006 158)` |
| Teks sekunder | `--muted-foreground` | `oklch(0.48 0.012 160)` | `oklch(0.72 0.012 158)` |
| Brand | `--primary` | `oklch(0.43 0.09 158)` | `oklch(0.74 0.14 158)` |
| Tint brand | `--accent` | `oklch(0.94 0.025 158)` | `oklch(0.3 0.04 158)` |
| Sorotan | `--hero` → `--hero-deep` | `oklch(0.46 0.1 158)` → `oklch(0.29 0.065 162)` | `oklch(0.4 0.09 158)` → `oklch(0.24 0.05 162)` |
| Garis | `--border` | `oklch(0.91 0.005 158)` | `oklch(1 0 0 / 9%)` |
| Fokus | `--ring` | `oklch(0.55 0.12 158)` | `oklch(0.74 0.14 158)` |
| Bahaya | `--destructive` | `oklch(0.55 0.2 27)` | `oklch(0.7 0.16 25)` |

Status (latar lembut + tinta `*-ink`, kontras ≥ 7:1 di kedua mode): To Do netral ·
In Progress amber · In Review biru · Done hijau. Prioritas: LOW netral · MEDIUM amber · HIGH merah lembut.

**The One-Green Rule.** Hijau brand menandai aksi, posisi, dan sorotan. Warna status hanya
dipakai untuk status, dan status selalu didampingi ikon dan label (`TASK_STATUSES` di
`src/lib/task-status.ts`).

## Typography

- **Display**: Geist 600, 36px (30px di ponsel), tracking −0.025em. Untuk judul halaman.
- **Metric**: Geist 600, 48px (36px di ponsel), tracking −0.04em, `tabular-nums`. Untuk angka kartu statistik.
- **Title**: Geist 600, 16px, tracking ketat. Untuk judul panel dan kartu.
- **Body**: Geist 400, 14px. **Label** 14px 500 sentence case (tidak lagi uppercase).
- **Caption**: Geist 12px untuk meta, sublabel statistik, dan sumbu chart.
- **Mono**: Geist Mono 13px, hanya untuk kode, id, dan data terukur.

Label grup sidebar adalah satu-satunya teks uppercase (12px, tracking 0.06em).

## Layout

- **App:** sidebar 240px menyatu dengan ground (bukan panel gelap). Topbar adalah bar putih
  membulat setinggi 64px yang sticky di dalam area konten. Konten diberi padding 12/16/20px.
  Di bawah 1024px sidebar menjadi drawer.
- **Dashboard:** baris 4 kartu statistik (2×2 di ponsel). Di bawahnya grid 12 kolom: grafik
  tenggat (5), progress (4), tenggat dekat (3); lalu tabel "Task saya" (9) dan panel Project (3).
  Di ponsel semua panel menumpuk satu kolom; tabel menyembunyikan kolom Project, Prioritas, dan Tenggat.
- **Auth:** panel kiri berupa kartu hijau sorotan dengan inset 12px dan radius 28px, berisi
  preview papan. Kanan adalah form dengan lebar maksimum 384px.
- Ritme spasi kelipatan 4px; jarak antarpanel 16px (12px di ponsel).

## Elevation & Depth

Panel memakai garis 1px, bukan bayangan. Bayangan hanya dipakai bila elemen memang terangkat:
- Hover kartu task/project: bayangan berofset `0 6–10px 16–24px` hijau gelap 18–30%.
- Kartu yang sedang di-drag: `0 18px 36px -12px` 30%.
- Dialog: `0 24px 48px -16px` 25%. Overlay hijau-hitam 40% **tanpa blur**.

## Shapes

- Tombol dan chip: pil penuh. Tinggi tombol 40px (sm 36, lg 44).
- Panel, kartu statistik, topbar, dan lajur board: `rounded-2xl` (±25px). Kartu task, field, dan tile ikon: `rounded-xl` (±20px).
- Item sidebar aktif: latar panel + indikator hijau 4×24px di tepi kiri sidebar.

## Components

| Komponen | Perlakuan |
| --- | --- |
| Button | `default` = pil hijau + bayangan tipis; `outline` = pil putih, garis tinta 15%; `ghost` = hover latar sekunder; `destructive` = pil merah. |
| Status badge | `StatusBadge` (`components/shared/status-badge.tsx`): pil tone status + ikon + label. Prioritas memakai `PRIORITY_TONES` (`lib/task-priority.ts`). |
| Input / Select / Textarea | Kotak `rounded-xl`, latar panel, garis `--input`; fokus = garis `--ring` + cincin 3px ring/20%. Invalid = garis + cincin merah. |
| Panel | `rounded-2xl border bg-card p-5`, judul `title` di kiri, aksi opsional di kanan (komponen `Panel` di `features/dashboard/panel.tsx`). |
| Kartu statistik | Kartu sorotan hijau untuk total (satu tombol panah 40px ke daftar project) + tiga kartu putih dengan `StatusBadge`, angka `metric`, lalu label dan sublabel yang dihitung dari data. |
| Grafik pil | Satu pil per hari, tinggi proporsional. Hari tanpa task berarsir, hari ini ditandai titik + teks tebal. Angka selalu tertulis di atas pil. |
| Progress | Setengah donat SVG (`pathLength=100`): selesai hijau brand, berjalan amber (`--status-progress-ink`, rona berbeda dari hijau), belum berarsir. Legend memakai swatch yang sama. |
| Board | Lajur `bg-secondary/70` radius 20px; header berisi ikon status + label + jumlah. Kartu task putih dengan garis, lajur kosong bergaris putus-putus. |
| Tabel | Header 12px muted, sel `px-3 py-2.5`, kolom sekunder disembunyikan di layar sempit, paginasi server di footer. |
| Sidebar | Grup "Menu"/"Admin". Item 44px; aktif = latar panel, teks tebal, ikon hijau, indikator kiri. |

## Do's and Don'ts

**Do's**

- Pakai `--primary` untuk satu aksi utama per area; aksi lain `outline`/`ghost`.
- Tampilkan status dengan `statusMeta()` (ikon + label + tone).
- Tandai "kosong/belum" dengan `.hatch`.
- Ukur kontras dengan `bun scripts/contrast.ts` setiap kali token berubah.
- Hormati `prefers-reduced-motion`.

**Don'ts**

- Jangan menambah warna brand kedua atau memakai warna status sebagai dekorasi.
- Jangan pakai gradien selain `.hero-surface`, teks gradien, glass, atau blur.
- Jangan memudarkan teks di atas kartu sorotan di bawah 85% opasitas (di 75% kontrasnya turun ke 4,5:1).
- Jangan menaruh eyebrow/kicker di atas judul.
- Jangan pakai border kiri berwarna di kartu atau alert.
- Jangan pakai emoji atau glif Unicode sebagai ikon; satu pustaka: lucide-react.
- Jangan menulis klaim angka yang tidak berasal dari data (mis. "naik dari bulan lalu").
