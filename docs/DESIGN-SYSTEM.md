# DESIGN-SYSTEM — Task Management

Token dan komponen UI. Versi: 1.0 · Terakhir diperbarui: 2026-06-01
Referensi visual: screenshot board "weihū" (sidebar putih, kartu pastel gradient, header ungu).

## 1. Prinsip

1. **Pastel, bukan klinis** — kartu task memakai gradient lembut; warna menandai status, bukan dekorasi.
2. **Hierarki jelas** — satu aksi utama per layar (ungu solid), sisanya netral/outline.
3. **Padat tapi lapang** — radius besar, bayangan lembut, whitespace lega di board.
4. **Aksesibel** — kontras teks ≥ 4.5:1, target klik ≥ 40px, navigasi keyboard penuh, tidak hanya warna.

## 2. Warna

### 2.1 Warna inti (CSS variables, Tailwind v4 `@theme`)

| Token          | Nilai     | Pemakaian                                        |
| -------------- | --------- | ------------------------------------------------ |
| `--background` | `#F7F7FB` | Latar aplikasi (abu muda kebiruan)              |
| `--surface`    | `#FFFFFF` | Sidebar, topbar, popover, dialog                 |
| `--foreground` | `#1F2430` | Teks utama                                        |
| `--muted`      | `#6B7280` | Teks sekunder, label                               |
| `--muted-foreground` | `#9AA0AE` | Placeholder, ikon non-aktif                  |
| `--border`     | `#E8E9F2` | Garis pembatas                                    |
| `--ring`       | `#5B4FE9` | Focus ring                                        |
| `--primary`    | `#5B4FE9` | Tombol utama, logo, aktif sidebar                 |
| `--primary-foreground` | `#FFFFFF` | Teks di tombol utama                    |
| `--destructive` | `#E5484D` | Hapus, error                                       |
| `--success`    | `#12A150` | Sukses                                            |
| `--warning`    | `#F5A524` | Peringatan, prioritas tinggi                      |

### 2.2 Gradient kartu task (mengikuti screenshot)

| Nama         | Gradient                                  | Dipakai untuk status            |
| ------------ | ----------------------------------------- | ------------------------------- |
| `card-lilac` | `linear-gradient(180deg,#E7E3FF 0%,#DCD6FF 100%)` | To Do                   |
| `card-peach` | `linear-gradient(180deg,#FFE6D2 0%,#FFD8BC 100%)` | In Progress              |
| `card-pink`  | `linear-gradient(180deg,#FFDCE9 0%,#FFC9DE 100%)` | In Review                |
| `card-mint`  | `linear-gradient(180deg,#D9F5E4 0%,#C6EFD7 100%)` | Done                     |
| `card-blue`  | `linear-gradient(180deg,#DCE9FF 0%,#C9DEFF 100%)` | Compose / draft            |

Teks pada kartu: `#3A3F52` (bukan hitam) agar kontras tetap ≥ 4.5:1 di atas gradient pastel.

### 2.3 Aksen per status

| Status        | Aksen   | Badge   |
| ------------- | ------- | ------- |
| To Do         | `#6C5CE7` | ungu muda  |
| In Progress   | `#F59E0B` | amber     |
| In Review     | `#EC4899` | pink      |
| Done          | `#12A150` | hijau     |

Prioritas task: `LOW` abu-abu · `MEDIUM` biru · `HIGH` merah.

### 2.4 Dark mode

`next-themes` dengan `class`. Di dark mode: latar `#12131A`, surface `#1B1D26`,
teks `#E6E8EF`, border `#2A2D3A`. Gradient kartu dipertahankan tetapi versi lebih redup
(`filter: brightness(.9) saturate(.95)`) agar teks tetap terbaca.

## 3. Tipografi

Font: **Inter** (fallback system). Mono untuk id/kode: `ui-monospace`.

| Token       | Ukuran | Weight | Line height | Pemakaian                  |
| ----------- | ------ | ------ | ----------- | -------------------------- |
| `display`   | 28px   | 700    | 1.2         | Judul halaman              |
| `h1`        | 22px   | 650    | 1.3         | Judul section               |
| `h2`        | 18px   | 600    | 1.35        | Judul kolom board           |
| `body`      | 14px   | 400    | 1.5         | Teks normal, isi kartu      |
| `body-sm`   | 13px   | 400    | 1.45        | Teks sekunder, meta kartu   |
| `caption`   | 12px   | 500    | 1.4         | Label, badge, timestamp     |
| `title`     | 15px   | 600    | 1.35        | Judul task di kartu         |

## 4. Spasi, Radius, Bayangan

- Spasi: kelipatan 4px — `4 8 12 16 20 24 32 40 48`.
- Radius: `sm 8` (chip/button kecil) · `md 12` (input, badge besar) · `lg 16` (kartu, panel) · `full` (avatar, pill).
- Border: 1px `--border`.
- Bayangan:
  - `shadow-card`: `0 1px 2px rgba(31,36,48,.06), 0 8px 20px rgba(31,36,48,.06)` — kartu task.
  - `shadow-pop`: `0 12px 32px rgba(31,36,48,.14)` — dropdown, dialog.
  - `shadow-none` pada border saja untuk kolom board.

## 5. Layout

### 5.1 Grid aplikasi

```
┌────────────┬──────────────────────────────────────────────┐
│ Sidebar    │ Topbar (search, breadcrumbs, user menu)       │
│ 240px      ├──────────────────────────────────────────────┤
│ (fixed)    │ Konten / Board kanban (4 kolom)               │
└────────────┴──────────────────────────────────────────────┘
```

- Sidebar lebar 240px, `position: fixed`, tinggi penuh, background `--surface`.
- Konten margin-left 240px.
- < 1024px: sidebar jadi drawer (overlay + tombol menu di topbar).
- < 768px: topbar ringkas (search jadi ikon), board scroll horizontal dengan kolom min 280px.

### 5.2 Sidebar (mengikuti screenshot)

Struktur: brand (logo ungu + nama) → grup utama (Tasks, Activities) → grup MAIN (Dashboard,
Schedule, Note, Projects, Report) → grup RECORDS (Team, Clients) → footer (Settings, Support, user card).

Item aktif: background ungu muda `rgba(91,79,233,.10)`, teks `--primary`, ikon terisi, radius 10px.
Tiap grup punya label uppercase 11px, letter-spacing .06em, warna `--muted-foreground`.
User card di footer: avatar 36px + nama + email, dengan chevron.

### 5.3 Topbar

Tinggi 64px, background `--surface`, border-bottom. Berisi: sapaan (mis. "Welcome, Brooklyn"),
search (pill, background abu muda, ikon `Search`), shortcut badge `⌘K`, tombol notifikasi, tombol profil.
Mobile: sembunyikan sapaan & shortcut badge.

### 5.4 Board kanban

- 4 kolom: To Do · In Progress · In Review · Done.
- Header kolom: judul (h2) + jumlah kartu + tombol `+` dan menu.
- Gap antar kolom 16px; tiap kolom punya background `--background` (abu muda) dengan radius 16px,
  padding 12px, dan tinggi penuh (min-height 60vh).
- Kartu: radius 14px, padding 12px, bayangan `shadow-card`, jarak antar kartu 12px.
- Kolom bisa di-scroll vertikal (max-height calc(100vh - 220px)).

## 6. Komponen

| Komponen          | Spec                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------- |
| `Button`          | Varian `primary` (ungu solid, teks putih), `secondary` (abu muda), `outline`, `ghost`, `destructive`. Radius 10px, tinggi 40px, ikon 16px. Fokus-visible ring 2px `--ring`. |
| `Card`            | Permukaan putih, radius 16px, border 1px, `shadow-card`. Varian status memakai gradient §2.2.     |
| `Badge`           | Pil (radius full), tinggi 22px, font 12px. Varian: `todo`/`progress`/`review`/`done`/priority.   |
| `Avatar`          | Bulat, 28–36px, fallback inisial dengan background ungu muda.                                  |
| `Input` / `Textarea` | Radius 10px, tinggi 40px, border `--border`, focus ring 2px `--ring` + border primary. Placeholder `--muted-foreground`. |
| `Select`          | Native select dengan styling custom, tinggi 40px.                                              |
| `Dialog`          | Overlay `rgba(31,36,48,.45)` + panel radius 16px, `shadow-pop`, lebar 480px. Fokus di dalam dialog, ESC menutup. |
| `DropdownMenu`    | Panel radius 12px, `shadow-pop`, item hover `--background`.                                      |
| `Table`           | Header uppercase 11px `--muted`, row border-bottom `--border`, row height 48px.                 |
| `Tabs`            | Underline 2px, tinggi 40px, state aktif teks `--primary`.                                        |
| `Toast`           | pojok kanan bawah, radius 12px, auto-dismiss 5s, varian success/error.                          |
| `EmptyState`      | Ikon 40px dalam lingkaran abu muda + judul + deskripsi + tombol aksi.                          |
| `Skeleton`        | shimmer 1.2s, `linear-gradient(90deg,#EEEFF4,#F7F7FB,#EEEFF4)`.                                 |
| `TaskCard`        | Judul (2 baris, truncate), baris badge prioritas + assignee avatar, meta (due date, jumlah lampiran, jumlah komentar), progress bar opsional. |
| `ColumnHeader`    | Judul + count pill + tombol tambah.                                                             |

## 7. State UI

| State    | Perlakuan                                                                              |
| -------- | --------------------------------------------------------------------------------------- |
| Loading  | Skeleton (kartu/tabel), bukan spinner penuh di layout board.                           |
| Error    | Alert inline di atas konten + tombol "Coba lagi". Pesan teknis tetap di log server.     |
| Empty    | EmptyState dengan aksi utama (mis. "Belum ada task" → "Buat task").                     |
| Sukses   | Toast hijau; optimistik update pada board.                                              |
| Disabled| Opasitas 60%, `cursor-not-allowed`, tetap fokusable agar terbaca screen reader.        |

## 8. Aksesibilitas

- Semua aksi berbasis ikon punya `aria-label`.
- Drag-and-drop punya alternatif keyboard: fokus kartu, tekan `←`/`→` atau tombol panah status.
- Kontras teks utama ≥ 4.5:1, teks besar ≥ 3:1, di semua status (kartu pastel included).
- Fokus tidak pernah dihapus; focus ring konsisten 2px.
- Board memakai landmark & heading yang berurutan (h1 halaman → h2 kolom).
- Form: label eksplisit, pesan error terhubung via `aria-describedby`.

## 9. Ikon

`lucide-react`, stroke 1.75, size 16 (UI) / 18 ( navigasi) / 20 (empty state).
Ikon yang dipakai: `LayoutDashboard`, `CalendarDays`, `FolderKanban`, `Users`, `Settings`,
`LifeBuoy`, `Search`, `Bell`, `Plus`, `MoreHorizontal`, `Paperclip`, `CheckCircle2`,
`Circle`, `AlertCircle`, `Loader2`, `Trash2`, `Upload`, `LogOut`.
