# DESIGN-SYSTEM — Task Management

Token dan komponen UI. Versi: 3.0 "Hijau Bersih" · Terakhir diperbarui: 2026-12-23
Referensi visual: dashboard bergaya "Donezo" (ground abu terang, panel putih membulat, hijau
hutan, kartu statistik besar, progress setengah donat berarsir, grafik pil). Riwayat v1 dan v2
ada di [Riwayat desain](#riwayat-desain) di akhir dokumen.

Token yang bisa dibaca mesin untuk agent ada di [`../DESIGN.md`](../DESIGN.md) (frontmatter) dan
`.impeccable/design.json` (dibuat ulang dengan `bun scripts/build-design-json.ts`). Nilai kanonik
ada di `src/app/globals.css`. Dokumen ini menjelaskan cara memakainya.

## 1. Prinsip

1. **Ground abu, panel putih.** Semua isi berada di panel putih membulat di atas ground abu
   terang yang sedikit hijau. Panel dipisahkan garis 1px, bukan bayangan.
2. **Satu hijau.** Hijau hutan (`--primary`) menandai aksi utama, posisi aktif, dan kartu
   sorotan. Warna status hanya dipakai untuk status.
3. **Status bukan sekadar warna.** Status selalu memakai ikon + label (`StatusBadge`,
   `statusMeta()`); porsi kosong atau "belum" di chart diberi arsir (`.hatch`).
4. **Terukur, bukan dikira.** Kontras dicek dengan `bun scripts/contrast.ts`, target klik ≥ 40px,
   navigasi keyboard penuh, dan angka di UI hanya berasal dari data.

## 2. Warna

### 2.1 Inti

| Token | Light | Dark | Pemakaian |
| --- | --- | --- | --- |
| `--background` | `oklch(0.965 0.004 155)` | `oklch(0.17 0.01 158)` | Ground aplikasi, sidebar |
| `--card` | `oklch(1 0 0)` | `oklch(0.21 0.01 158)` | Panel, topbar, kartu |
| `--foreground` | `oklch(0.2 0.012 160)` | `oklch(0.95 0.006 158)` | Teks utama |
| `--muted-foreground` | `oklch(0.48 0.012 160)` | `oklch(0.72 0.012 158)` | Teks sekunder, header tabel |
| `--primary` | `oklch(0.43 0.09 158)` | `oklch(0.74 0.14 158)` | Aksi utama, item aktif, chart "selesai" |
| `--accent` / `-foreground` | `oklch(0.94 0.025 158)` / `oklch(0.33 0.07 158)` | `oklch(0.3 0.04 158)` / `oklch(0.9 0.06 158)` | Tile ikon, avatar inisial |
| `--hero` → `--hero-deep` | `0.46 0.1 158` → `0.29 0.065 162` | `0.4 0.09 158` → `0.24 0.05 162` | Kartu sorotan (`.hero-surface`), panel auth |
| `--border` | `oklch(0.91 0.005 158)` | `oklch(1 0 0 / 9%)` | Garis panel |
| `--ring` | `oklch(0.55 0.12 158)` | `oklch(0.74 0.14 158)` | Focus ring |
| `--destructive` | `oklch(0.55 0.2 27)` | `oklch(0.7 0.16 25)` | Hapus, error |

### 2.2 Status & prioritas

Latar lembut ditambah tinta `*-ink`, dengan kontras ≥ 7:1 di kedua mode.

| Status | Ikon | Light | Dark |
| --- | --- | --- | --- |
| To Do | `Circle` | netral `0.94 0.006 158` | `0.28 0.008 158` |
| In Progress | `CircleDashed` | amber `0.95 0.06 85` | `0.32 0.06 75` |
| In Review | `Eye` | biru `0.94 0.035 245` | `0.31 0.06 250` |
| Done | `CircleCheck` | hijau `0.94 0.045 158` | `0.32 0.06 158` |

Prioritas (`PRIORITY_TONES` di `src/lib/task-priority.ts`): `LOW` netral · `MEDIUM` amber ·
`HIGH` merah lembut. Labelnya memakai istilah produk (`LOW/MEDIUM/HIGH`, PRODUCT.md).

### 2.3 Mode gelap

Ground hijau-hitam dengan panel satu tingkat lebih terang, dan hijau brand dinaikkan ke
L 0.74 agar tetap terbaca. Tema dipilih user lewat tombol di topbar (next-themes), tidak
ditentukan kategori.

## 3. Tipografi

Satu keluarga font: **Geist** (dan **Geist Mono**), dimuat lewat `next/font/google` (self-hosted).
`font-heading` adalah alias ke Geist.

| Peran | Ukuran | Weight | Tracking | Catatan |
| --- | --- | --- | --- | --- |
| Display | 36px (30px ponsel) | 600 | −0.025em | Judul halaman |
| Metric | 48px (36px ponsel) | 600 | −0.04em | Angka statistik, `tabular-nums` |
| Title | 16px | 600 | ketat | Judul panel/kartu |
| Body / Label | 14px | 400 / 500 | — | Label form sentence case |
| Caption | 12px | 400–500 | — | Meta, sumbu chart, sublabel |
| Mono | 13px | 400 | — | Kode, id, data terukur |

Teks di atas kartu sorotan minimal berwarna `hero-foreground/85`. Di 75% opasitas, kontras
di sudut terang gradien turun ke 4,5:1.

## 4. Spasi, Radius, Garis

- Spasi: kelipatan 4px; jarak antarpanel 16px (12px di ponsel), padding panel 20px.
- Radius (`--radius: 0.875rem`):
  - `rounded-2xl` ±25px untuk panel, topbar, kartu statistik, dan lajur board.
  - `rounded-xl` ±20px untuk kartu task, field, dan tile ikon.
  - Pil untuk tombol dan chip.
- Garis: 1px `--border`. Lajur board yang kosong memakai garis putus-putus.
- Bayangan hanya untuk elemen yang terangkat: hover kartu, drag, dan dialog (lihat DESIGN.md).

## 5. Layout

### 5.1 App

```
┌──────────┬────────────────────────────────────────────────────┐
│ Sidebar  │ ╭ Topbar putih membulat (sapaan · tema · profil) ╮  │
│ 240px    ├────────────────────────────────────────────────────┤
│ (ground) │ Judul halaman + aksi                               │
│ Menu     │ Konten (dashboard / project / board / pengaturan)  │
│ Admin    │                                                    │
└──────────┴────────────────────────────────────────────────────┘
```

- Sidebar 240px menyatu dengan ground. Item aktif berlatar panel, teks tebal, ikon hijau, dan
  indikator 4×24px di tepi kiri. Grup "Menu" dan "Admin" (Admin hanya untuk `user:manage`).
- Topbar sticky di area konten. Menu profil menampilkan avatar, nama, dan email (≥640px).
- Di bawah 1024px sidebar menjadi drawer. Lajur board minimal 280px dan board scroll horizontal.

### 5.2 Dashboard (P9)

```
┌ Total (hijau) ┬ In Progress ┬ In Review ┬ Done ┐   ← 2×2 di ponsel
├ Tenggat 7 hari (5) ┬ Progress (4) ┬ Tenggat dekat (3) ┤
├ Task saya — tabel, paginasi server (9) ┬ Project (3) ┤
```

- Data: `GET /api/v1/dashboard/summary` dan `GET /api/v1/me/tasks?page&pageSize`. Keduanya
  dibatasi keanggotaan project di query; pemegang `project:manage` melihat semua project.
- "Hari ini" dihitung di zona waktu tim (Asia/Jakarta); tanggal dikirim sebagai `YYYY-MM-DD`.
- Setiap mutation menandai query dashboard basi, sehingga dashboard dimuat ulang saat dibuka berikutnya.

### 5.3 Auth

- Pada viewport ≥ 1280×720, panel kiri berupa kartu sorotan hijau (inset 12px, radius 28px)
  berisi marka, judul, dan preview papan. Kanan berisi form dengan lebar maksimum 384px.
  Panel kiri harus muat tanpa scroll di 1280×720 dan 1375×730, karena panel yang meluap
  menjadi kontainer gulir yang menyerap Tab pertama.
- Di bawah ukuran itu, hanya marka dan form yang tampil. Preview menampilkan empat lajur jika
  lebarnya ≥ 33rem.

## 6. Komponen

| Komponen | Spec |
| --- | --- |
| `Button` | Pil, tinggi 40px (sm 36, lg 44). `default` hijau + bayangan tipis; `outline` putih bergaris tinta 15%; `ghost`; `destructive`; `link` hijau. |
| `Input` / `Textarea` / `NativeSelect` / `Select` | `rounded-xl`, latar panel, garis `--input`. Fokus: garis ring + cincin 3px ring/20%. Invalid: garis + cincin merah. |
| `FormField` | Label 14px 500 sentence case di atas field; hint atau error di bawah (`leading-4`). |
| `Card` / `Panel` | `rounded-2xl border bg-card`; `Panel` (dashboard) berisi judul + aksi di header. |
| `StatusBadge` | Pil tone status + ikon + label, ukuran `sm` (24px) / `md` (28px). |
| Kartu statistik | Kartu sorotan (total + panah 40px) dan tiga kartu status. Angka metric; sublabel dihitung dari data. |
| Grafik pil | Tinggi proporsional, angka di atas pil. Hari kosong berarsir, hari ini ditandai titik. Ada teks `sr-only` per hari. |
| Progress | Setengah donat SVG: selesai hijau, berjalan amber, belum berarsir. Legend memakai swatch sama; ada `figcaption` sr-only. |
| Tabel "Task saya" | TanStack Table v8 `manualPagination`. Kolom Project/Prioritas/Tenggat disembunyikan di layar sempit. Halaman di luar jangkauan kembali ke halaman terakhir. |
| Board | Lajur `bg-secondary/70` dengan header ikon status + label + jumlah. `TaskCard` putih bergaris, hover terangkat. |
| `Dialog` | Overlay hijau-hitam 40% tanpa blur, panel `rounded-2xl` p-6, footer abu. |
| `EmptyState` | Ikon di tile `rounded-2xl` aksen + judul + deskripsi + aksi. |

## 7. State UI

| State | Perlakuan |
| --- | --- |
| Loading | Skeleton berbentuk sama dengan konten akhir (kartu, panel, baris tabel). |
| Error | Alert inline + "Coba lagi"; 403/404 menjadi EmptyState tanpa retry. |
| Empty | Dashboard tanpa project → EmptyState + "Buat project". Panel kosong memberi kalimat singkat + ikon hijau. |
| Sukses | Toast; update optimistik di board. |
| Disabled | Opasitas 50%. |

## 8. Aksesibilitas

- Target klik ≥ 40px; aksi ikon selalu punya `aria-label`.
- Kontras: semua pasangan token di light dan dark lolos `bun scripts/contrast.ts`.
- Status selalu ikon + label; chart punya padanan teks sr-only.
- Drag-and-drop board punya alternatif tombol dan menu keyboard.
- Fokus terlihat: ring hijau 2px.

## 9. Gerak

- `plate-deal` 500ms: lajur preview auth muncul berurutan (momen utama).
- `card-deal` 450ms: kartu task naik 6px saat muncul.
- Tinggi pil grafik: transisi 500ms ease-out saat data berubah.
- Hover dan fokus: 150ms. Semua entrance hanya berjalan di `prefers-reduced-motion: no-preference`.

## 10. Ikon

`lucide-react`, stroke 1.75 (2 untuk ikon status kecil), size 16 (UI) / 20 (navigasi, empty
state). Emoji dan glif Unicode dilarang. Marka brand (Google, GitHub) digambar sebagai SVG sendiri.

## Riwayat desain

### v2 "Buku Kerja Tim" (2026-12-21 → 2026-12-23, superseded)

Kertas krem `oklch(0.962 0.018 85)`, sidebar panel tinta hitam hangat, aksi utama pil tinta,
field bergaris bawah (ledger), plate status pastel (ungu, kuning, merah muda, hijau), dan font
Bricolage Grotesque + Hanken Grotesk + JetBrains Mono. Diganti oleh v3 atas permintaan user
(tampilan lebih modern dengan latar putih/abu terang; referensi Donezo).

### v1 "weihū" (superseded)

Versi 1.0 (2026-06-01) mengacu pada screenshot board "weihū": sidebar putih, kartu task dengan
gradient pastel, header ungu, font Inter, aksen utama `#5B4FE9`. Diganti penuh menjadi arah
"Buku Kerja Tim" (v2, 2026-12-21) karena referensi visual produk berubah ke gambar "intelly"
(panel tinta + kertas krem + plate pastel); keputusan disetujui user (lihat
`docs/issue/auth-ui-design/spec.md`).

Perbedaan pokok v1 → v2:

| Aspek | v1 (weihū) | v2 (Buku Kerja Tim) |
| --- | --- | --- |
| Sidebar | Putih, aksen ungu | Panel tinta (hitam hangat) |
| Latar | `#F7F7FB` abu kebiruan | Kertas krem `oklch(0.962 0.018 85)` |
| Aksi utama | Tombol ungu solid | Pil tinta hitam |
| Kartu task | Gradient pastel + bayangan | Kartu putih garis 1px di atas kolom plate, tanpa bayangan |
| Warna status | Gradient `card-lilac/peach/pink/mint/blue` | Plate solid `--status-*` + teks `*-ink` |
| Tipografi | Inter | Bricolage Grotesque (display) + Hanken Grotesk (isi) + JetBrains Mono |
| Input | Kotak radius 10px + ring | Garis bawah (ledger) |
| Dark mode | Filter brightness pada gradient | Palet gelap turunan eksplisit |

Nilai historis v1 yang masih berguna: struktur sidebar dan topbar (§5.2 v1) tetap menjadi acuan
layout app di P5 (diadaptasi ke panel tinta), dan spec komponen state UI (§7 v1) masih dipakai
apa adanya di bagian State UI dokumen ini.
