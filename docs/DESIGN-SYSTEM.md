# DESIGN-SYSTEM — Task Management

Token dan komponen UI. Versi: 2.1 · Terakhir diperbarui: 2026-12-21
Referensi visual: screenshot "intelly" (panel tinta, kertas krem, plate pastel) dan
"Movadex" (kartu putih bertumpuk di atas kolom pastel) untuk kartu task.
Riwayat desain v1 (weihū: sidebar putih, aksen ungu, Inter) ada di bagian
[Riwayat desain](#riwayat-desain-v1-superseded) di bagian akhir dokumen ini.

Token mesin-readable untuk agent ada di [`../DESIGN.md`](../DESIGN.md) (frontmatter) dan
`.impeccable/design.json` (ramp, motion, komponen). Nilai kanonik tetap di
`src/app/globals.css` — dokumen ini menjelaskan cara pakainya, bukan menggandakannya.

## 1. Prinsip

1. **Kertas dan tinta** — permukaan krem hangat, teks tinta hitam hangat. Tidak putih murni,
   tidak abu netral.
2. **Warna terkurasi** — hanya empat warna plate status, satu merah bata untuk bahaya, satu
   magenta untuk fokus. Warna di luar plate = kesalahan.
3. **Aksi tegas, sisanya pelan** — satu aksi utama per layar (pil tinta), sisanya garis atau
   teks. Radius besar, ruang lega, tanpa bayangan generik.
4. **Terukur, bukan dikira** — kontras dicek dengan `bun scripts/contrast.ts`; target klik
   ≥ 40px; navigasi keyboard penuh; status tidak pernah ditandai hanya dengan warna.

## 2. Warna

### 2.1 Inti (CSS variables, Tailwind v4 `@theme`)

| Token | Light | Dark | Pemakaian |
| --- | --- | --- | --- |
| `--background` | `oklch(0.962 0.018 85)` | `oklch(0.185 0.012 70)` | Latar aplikasi (kertas) |
| `--card` | `oklch(0.988 0.012 85)` | `oklch(0.235 0.012 70)` | Panel, popover |
| `--foreground` | `oklch(0.22 0.012 70)` | `oklch(0.94 0.015 85)` | Tinta utama |
| `--muted-foreground` | `oklch(0.45 0.022 75)` | `oklch(0.7 0.02 80)` | Tinta sekunder, label |
| `--primary` | `oklch(0.22 0.012 70)` | `oklch(0.94 0.015 85)` | Aksi utama (pil tinta) |
| `--primary-foreground` | `oklch(0.988 0.012 85)` | `oklch(0.19 0.012 70)` | Teks di aksi utama |
| `--border` | `oklch(0.88 0.02 82)` | `oklch(1 0 0 / 14%)` | Garis |
| `--ring` | `oklch(0.55 0.18 350)` | `oklch(0.72 0.14 350)` | Focus ring |
| `--destructive` | `oklch(0.55 0.19 27)` | `oklch(0.68 0.16 25)` | Hapus, error |
| `--sidebar` | `oklch(0.17 0.01 70)` | `oklch(0.125 0.01 70)` | Panel tinta (sidebar) |

### 2.2 Plate status

Warna terkurasi di dalam kartu berstatus; teks memakai token `*-ink` agar kontras ≥ 4.5:1.

| Status | Light | Dark | Teks |
| --- | --- | --- | --- |
| To Do (`--status-todo`) | `oklch(0.9 0.055 300)` | `oklch(0.34 0.07 300)` | `--status-todo-ink` |
| In Progress (`--status-progress`) | `oklch(0.93 0.11 95)` | `oklch(0.38 0.09 95)` | `--status-progress-ink` |
| In Review (`--status-review`) | `oklch(0.9 0.065 5)` | `oklch(0.36 0.08 5)` | `--status-review-ink` |
| Done (`--status-done`) | `oklch(0.9 0.07 150)` | `oklch(0.34 0.07 150)` | `--status-done-ink` |

Badge prioritas task (kartu putih di atas plate):

| Prioritas | Light | Dark | Teks |
| --- | --- | --- | --- |
| `LOW` (`--priority-low`) | `oklch(0.935 0.022 85)` | `oklch(0.28 0.012 70)` | `--priority-low-ink` |
| `MEDIUM` (`--priority-medium`) | `oklch(0.93 0.11 95)` | `oklch(0.38 0.09 95)` | `--priority-medium-ink` |
| `HIGH` (`--priority-high`) | `oklch(0.55 0.19 27)` | `oklch(0.68 0.16 25)` | `--priority-high-ink` |

Prioritas task: `LOW` abu-abu · `MEDIUM` biru · `HIGH` merah bata (destructive).

### 2.3 Mode gelap

Bukan sekadar inversi: krem menjadi hitam hangat, tinta menjadi krem, plate menjadi versi
redup dengan tinta terang. Skema warna ini sudah menurunkan kontras plate dark agar tetap
terbaca.

## 3. Tipografi

| Peran | Font | Ukuran | Weight | Line height | Tracking |
| --- | --- | --- | --- | --- | --- |
| Display | Bricolage Grotesque | `clamp(2.6rem, 3.6vw, 3.8rem)` | 600 | 1.02 | −0.02em |
| Headline | Bricolage Grotesque | 30px | 600 | 1.2 | −0.01em |
| Title | Bricolage Grotesque | 18px | 600 | 1.35 | — |
| Body | Hanken Grotesk | 16px | 400 | 1.5 | — |
| Label | Hanken Grotesk | 11.5px | 500 | 1.4 | 0.12em (uppercase) |
| Micro | Hanken Grotesk | 10.9 / 9.9 / 9.3px | 500–600 | 1.0–1.4 | 0.08–0.14em |
| Mono | JetBrains Mono | 13px | 400 | 1.5 | — |

Font dimuat via `next/font` (self-hosted, bukan CDN runtime). Body maksimum 70ch.

## 4. Spasi, Radius, Garis

- Spasi: kelipatan 4px — `4 8 12 16 24 32 48`.
- Radius: `sm 6` · `md 10` (kontrol) · `lg 12` (plate) · `xl 16` (kartu) · `pill` (tombol).
- Garis: 1px `--border`; garis bawah field adalah satu-satunya garis dekoratif.
- Bayangan: **hampir tidak ada**. `--plate-lift` (`0 1px 0 0 oklch(22% 0.012 70 / 8%)`) untuk
  plate bertumpuk. Permukaan datar, kedalaman dari bobot tinta dan jarak.

## 5. Layout

### 5.1 Auth (selesai)

```
┌───────────────────────┬────────────────────────┐
│ Panel tinta (1.05fr)  │ Form (0.95fr)           │
│ marka + headline      │ judul + subjudul        │
│ + preview 4 plate     │ field garis bawah       │
│                       │ pil tinta (CTA)         │
└───────────────────────┴────────────────────────┘
```

- Pada viewport minimal 1280 × 720 CSS px, layout memakai dua kolom setinggi
  viewport; masing-masing dapat digulir saat konten melebihi ruangnya. Panel tinta
  tidak mengikuti tinggi form. Form lebar maks. 384px dan judul kedua halaman
  memakai garis awal yang sama.
- Saat lebar atau tinggi viewport di bawah batas tersebut, panel tinta
  disembunyikan dan marka produk berada di atas form.
  Registrasi memasangkan nama dengan username dan password dengan konfirmasi
  pada ≥640px; di bawahnya, semua field disusun satu kolom.
- Preview papan adalah contoh statis. Saat area preview selebar ≥36rem, empat lajur
  tampil sejajar; di bawahnya, lajur disusun dua per baris. Header tiap lajur memuat
  nama status dan jumlah kartu; tidak ada kontrol papan tiruan.
- `/login` dan `/register` memakai `AuthSwitcher` yang sama. Hanya form yang
  bergeser (16px; 160ms keluar, 240ms masuk), sementara URL diperbarui melalui
  history. Fokus pindah ke judul form baru, dan `callbackUrl` tetap dijaga.
- Opsi Google dan GitHub diletakkan setelah tombol utama dan pemisah "atau".
  Keduanya tetap dinonaktifkan dengan keterangan "Segera hadir" sampai P3.

### 5.2 App (selesai)

```
┌────────────┬──────────────────────────────────────────────┐
│ Sidebar    │ Topbar (sapaan, tema, menu profil)            │
│ 240px      ├──────────────────────────────────────────────┤
│ (panel     │ Konten / Board kanban (4 kolom)               │
│  tinta)    │                                               │
└────────────┴──────────────────────────────────────────────┘
```

- Sidebar 240px fixed, latar panel tinta; konten margin-left 240px.
- <1024px sidebar jadi drawer dan lajur board minimal 280px; ≥1024px minimal 240px. Board scroll
  horizontal bila tidak muat.
- Topbar hanya memuat kontrol yang berfungsi. Search ditambahkan di P9.
- Kartu papan: seluruh kartu membuka detail; di bawahnya ← / Pindahkan / → dengan target 40px.
  Drag untuk mouse (jarak 6px) dan sentuh (tahan 200ms); keyboard memakai tombol dan menu.
- Saat drag, lajur terlarang diredupkan **dan** bertuliskan "Tidak bisa ke sini"; lajur tujuan yang
  sah diberi ring.
- Filter memakai `NativeSelect` bergaya garis bawah yang sama dengan `Input`.

## 6. Komponen

| Komponen | Spec |
| --- | --- |
| `Button` | Pil (`999px`), tinggi 40px (lg 44, sm 36). Varian: `primary` (pil tinta), `outline` (garis tinta 20%), `secondary`, `ghost`, `destructive` (merah bata, teks putih). Focus-visible ring magenta 2px. |
| `Input` | Tanpa kotak: hanya garis bawah 1px, tinggi 44px. Fokus → garis tinta penuh + latar tinta 2%. `aria-invalid` → garis merah bata + pesan per field. |
| `Label` | Uppercase 11.5px, tracking 0.12em, tinta redup, selalu punya `htmlFor`. |
| `Card` | Latar panel, radius 16px, garis 1px, tanpa bayangan. |
| Plate status | Latar status, teks `*-ink`, radius 12px, padding 10/12px. |
| Sidebar item | Radius 10px; aktif = latar putih 8% + teks terang; grup berlabel uppercase 11px. |
| `Badge` | Pil, tinggi 20px, font 11.5px. |
| `TaskCard` (preview auth) | Kartu netral (`--card`) di dalam lajur status pastel, tanpa bayangan. Judul selebar kartu (Bricolage 600, 14px, maks. 2 baris), diikuti inisial, tenggat, dan indikator status. Baris bawah berisi jumlah komentar/lampiran serta badge prioritas di kanan; isinya boleh turun baris, tetapi tetap di dalam kartu. Referensi: Movadex, dengan warna dan tipografi Buku Kerja Tim. |
| OAuthButtons | Alternatif setelah tombol utama dan pemisah "atau"; berdampingan jika ruang cukup dan bertumpuk pada lebar sempit. Aktif sejak P3 — `signIn(provider, { callbackUrl })`; error OAuth tampil sebagai banner di `/login`. |
| `Dialog` | Overlay `oklch(22% 0.012 70 / 45%)`, panel radius 16px, fokus terkurung, ESC menutup. |
| `Toast` | Pojok kanan bawah, radius 12px, auto-dismiss 5s. |
| `EmptyState` | Ikon dalam lingkaran + judul + deskripsi + aksi. Tidak ada kartu di dalam kartu. |
| `Skeleton` | shimmer 1.2s pada warna muted; tidak ada spinner penuh di board. |

## 7. State UI

| State | Perlakuan |
| --- | --- |
| Loading | Skeleton, bukan spinner penuh di layout board. |
| Error | Alert inline di atas konten + tombol "Coba lagi"; pesan per field di bawah field. |
| Empty | EmptyState dengan aksi utama ("Belum ada task" → "Buat task"). |
| Sukses | Toast hijau; optimistik update pada board. |
| Disabled | Opasitas 50%, `cursor-not-allowed`, tetap fokusable. |

Pesan error per field berasal dari `fields` pada envelope API dan **tidak** diulang sebagai
alert umum bila sudah terpetakan ke field.

## 8. Aksesibilitas

- Semua aksi berbasis ikon punya `aria-label`; target klik ≥ 40px.
- Drag-and-drop board punya alternatif keyboard (`←`/`→`).
- Kontras teks ≥ 4.5:1 (large text ≥ 3:1) di semua status, termasuk plate pastel.
  Verifikasi: `bun scripts/contrast.ts` (membaca token langsung dari `globals.css`).
- Fokus tidak pernah dihapus; ring fokus magenta 2px konsisten.
- Form: label eksplisit, pesan error terhubung via `aria-describedby`.

## 9. Gerak

Satu orkestrasi per layar, bukan efek tersebar. Semua entrance berjalan hanya di
`prefers-reduced-motion: no-preference`.

- `auth-slide` — 160ms keluar, 240ms masuk. Pergantian form langsung tanpa animasi saat reduced motion.
- `plate-deal` — 500ms: empat kolom plate dealt berurutan (delay 70ms) di halaman auth.
- `card-deal` — 450ms: kartu task naik 6px ke tempatnya setelah kolomnya muncul.
- Transisi state (hover/fokus): 150ms, easing `cubic-bezier(0.2,0.7,0.3,1)`.

Larangan: hover bounce, parallax, loop tak berujung, dan animasi di `prefers-reduced-motion`.

## 10. Ikon

`lucide-react`, stroke 1.75, size 16 (UI) / 18 (navigasi) / 20 (empty state). Emoji dan glif
Unicode dilarang menggantikan ikon. Marka brand (Google, GitHub) digambar sebagai SVG sendiri.

## Riwayat desain — v1 (superseded)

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
