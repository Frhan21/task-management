---
name: Task Management
description: Papan status tim di atas kertas krem — tinta hitam, warna terkurasi di dalam plate.
colors:
  paper: "oklch(0.962 0.018 85)"
  surface: "oklch(0.988 0.012 85)"
  ink: "oklch(0.22 0.012 70)"
  ink-soft: "oklch(0.45 0.022 75)"
  sidebar-ink: "oklch(0.17 0.01 70)"
  rule: "oklch(0.88 0.02 82)"
  focus: "oklch(0.55 0.18 350)"
  danger: "oklch(0.55 0.19 27)"
  plate-todo: "oklch(0.9 0.055 300)"
  plate-progress: "oklch(0.93 0.11 95)"
  plate-review: "oklch(0.9 0.065 5)"
  plate-done: "oklch(0.9 0.07 150)"
typography:
  display:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "3.8rem"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.12em"
  micro:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "0.68rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.14em"
  micro-sm:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "0.62rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.08em"
  micro-xs:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "0.58rem"
    fontWeight: 600
    lineHeight: 1
  mono:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "6px"
  md: "10px"
  lg: "12px"
  xl: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  3xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.sidebar-ink}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "40px"
  button-destructive:
    backgroundColor: "{colors.danger}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "40px"
  input-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "0"
    height: "44px"
  card-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "16px"
  plate-todo:
    backgroundColor: "{colors.plate-todo}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "10px 12px"
  plate-progress:
    backgroundColor: "{colors.plate-progress}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "10px 12px"
  plate-review:
    backgroundColor: "{colors.plate-review}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "10px 12px"
  plate-done:
    backgroundColor: "{colors.plate-done}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "10px 12px"
---

# Task Management — Design System

## Overview

**Creative North Star: "Buku Kerja Tim" (The Team Ledger).**

Aplikasi ini diperlakukan seperti buku kerja tercetak di atas kertas krem: teks dicetak tinta
hitam, struktur ditandai garis, dan warna hanya muncul di dalam "plate" — kartu berlabel status
yang dicetak chromolithograph. Tidak ada kaca, tidak ada gradien dekoratif, tidak ada bayangan
halus di mana-mana. Kedalaman datang dari bobot tinta dan jarak, bukan dari efek.

**Key Characteristics:**

- Ground krem hangat, tinta hitam hangat — bukan putih murni dan bukan abu netral.
- Warna terkurasi: hanya empat warna plate status, satu merah bata untuk bahaya, satu magenta
  untuk fokus. Tidak ada warna bebas.
- Tipografi berkarakter: Bricolage Grotesque untuk heading (besar, rapat, tegas), Hanken
  Grotesk untuk isi (tenang, terbaca kecil).
- Aksi utama adalah pil tinta; aksi sekunder adalah garis.

## Colors

| Peran | Token | Light | Dark |
| --- | --- | --- | --- |
| Kertas (latar) | `--background` | `oklch(0.962 0.018 85)` | `oklch(0.185 0.012 70)` |
| Panel | `--card` | `oklch(0.988 0.012 85)` | `oklch(0.235 0.012 70)` |
| Tinta (teks) | `--foreground` | `oklch(0.22 0.012 70)` | `oklch(0.94 0.015 85)` |
| Tinta redup | `--muted-foreground` | `oklch(0.45 0.022 75)` | `oklch(0.7 0.02 80)` |
| Tinta pekat | `--primary` | `oklch(0.22 0.012 70)` | `oklch(0.94 0.015 85)` |
| Garis | `--border` | `oklch(0.88 0.02 82)` | `oklch(1 0 0 / 14%)` |
| Fokus | `--ring` | `oklch(0.55 0.18 350)` | `oklch(0.72 0.14 350)` |
| Bahaya | `--destructive` | `oklch(0.55 0.19 27)` | `oklch(0.68 0.16 25)` |
| Panel tinta (sidebar) | `--sidebar` | `oklch(0.17 0.01 70)` | `oklch(0.125 0.01 70)` |

Plate status (light): To Do `oklch(0.9 0.055 300)` · In Progress `oklch(0.93 0.11 95)` ·
In Review `oklch(0.9 0.065 5)` · Done `oklch(0.9 0.07 150)`. Tinta plate memakai token
`*_ink` tersendiri agar kontras ≥ 4.5:1 di kedua mode.

**The Plate Rule.** Warna hanya hidup di dalam kartu berstatus. Warna di luar plate = kesalahan.

## Typography

- **Display** — Bricolage Grotesque 600, `clamp(2.6rem, 3.6vw, 3.8rem)`, line-height 1.02,
  tracking −0.02em. Untuk judul halaman besar dan marka produk.
- **Headline** — Bricolage Grotesque 600, 30px. Judul section dan judul halaman auth.
- **Title** — Bricolage Grotesque 600, 18px. Judul kartu dan kolom board.
- **Body** — Hanken Grotesk 400, 16px, line-height 1.5. Maks 70ch.
- **Label** — Hanken Grotesk 500, 11.5px, uppercase, tracking 0.12em. Label form dan header kolom.
- **Micro** — tiga langkah mikro, hanya untuk label di dalam plate/kartu kecil: `micro` 10.9px
  (label kolom & footer uppercase, tracking 0.14em), `micro-sm` 9.9px (badge prioritas),
  `micro-xs` 9.3px (inisial avatar).
- **Mono** — JetBrains Mono 400, 13px. Id task, kode, angka tabular.

**The Rule.** Tinta sekunder selalu diturunkan dari hue tinta utama, tidak pernah abu-abu netral
yangخذ warna dari palet lain.

## Layout

- **Auth (Operate):** dua kolom setinggi viewport mulai dari 1280 × 720 CSS px. Kiri 1.05fr = panel
  tinta berisi marka, judul, dan preview; kanan 0.95fr = form dengan lebar maksimum
  384px dan titik awal judul yang sama untuk login dan register. Tinggi form tidak
  menggeser panel tinta. Pada viewport sempit atau pendek, hanya form dan marka
  yang tampil. Opsi OAuth berada di bawah tombol utama.
- **App (P5):** sidebar 240px fixed (panel tinta), konten margin-left 240px, topbar 64px di
  dalam area konten. Di bawah 1024px sidebar menjadi drawer, di bawah 768px board scroll
  horizontal dengan kolom minimum 280px.
- Ritme spasi: kelipatan 4px — 4 8 12 16 24 32 48. Ruang di atas judul selalu lebih besar dari
  ruang di bawahnya.

## Elevation & Depth

Permukaan datar. Kartu memakai garis 1px, bukan bayangan. Satu-satunya bayangan yang diizinkan
adalah `plate-lift` (`0 1px 0 0 oklch(22% 0.012 70 / 8%)`) untuk memisahkan plate yang bertumpuk.

**The Rule.** Kalau sebuah elemen terasa "melayang", itu salah. Kembalikan jadi garis.

## Shapes

- Tombol: pil penuh (`999px`), tinggi 40px (lg 44px, sm 36px).
- Kartu: radius 16px. Plate status: radius 12px. Field: tanpa radius, hanya garis bawah 1px.
- Avatar: bulat. Chip: pil.
- Garis bawah field adalah satu-satunya garis dekoratif yang boleh berwarna (merah bata saat
  invalid).

## Components

| Komponen | Perlakuan |
| --- | --- |
| Button | `primary` = pil tinta, teks krem; `outline` = garis tinta 20% + teks tinta; `ghost` = tanpa garis, hover latar tipis; `destructive` = pil merah bata, teks putih. Focus-visible: ring magenta 2px. |
| Input | Tanpa kotak: hanya garis bawah 1px. Fokus → garis berubah jadi tinta penuh + latar tinta 2%. Invalid → garis merah bata + pesan per field di bawahnya. |
| Label | Uppercase 11.5px tracking 0.12em, warna tinta redup, selalu terhubung ke input lewat `htmlFor`. |
| Card | Latar panel, radius 16px, garis 1px. |
| Plate status | Latar warna status, teks `*-ink`, radius 12px, padding 10/12px. |
| Sidebar | Latar panel tinta, teks krem; item aktif = latar putih 8% + teks krem terang; grup diberi label uppercase 11px tracking 0.14em. |
| Tombol ikon | Minimal 40px, selalu ada `aria-label`. |
| Dialog | Overlay gelap 45%, panel radius 16px, fokus terkurung di dalam, ESC menutup. |
| Toast | Pojok kanan bawah, radius 12px, auto-dismiss 5s. |
| Empty state | Ikon di dalam lingkaran + judul + deskripsi + aksi utama. Tidak ada kartu di dalam kartu. |

## Do's and Don'ts

**Do's**

- Gunakan warna hanya pada plate status, destructive, dan focus ring.
- Tulis heading dengan Bricolage Groteske; isi dengan Hanken Grotesk.
- Terapkan satu momen bergerak per layar (saat ini: plate status dealt di halaman auth).
- Pastikan kontras ≥ 4.5:1 dengan cara mengukur, bukan menebak (`bun scripts/contrast.ts`).
- Hormati `prefers-reduced-motion`.

**Don'ts**

- Jangan pakai gradient teks, glassmorphism, atau blur sebagai dekorasi.
- Jangan pakai border-kiri berwarna lebih dari 1px pada kartu atau alert.
- Jangan menaruh label kecil (kicker/eyebrow) di atas judul — judul membawa bobotnya sendiri.
- Jangan pakai bayangan soften di setiap kartu.
- Jangan pakai emoji atau glif Unicode sebagai pengganti ikon.
- Jangan pakai warna plate untuk dekorasi di luar konteks status.
