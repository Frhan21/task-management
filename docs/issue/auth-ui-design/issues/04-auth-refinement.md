# T-04 — Refinement auth: slide, OAuth, kartu task (v2.1)

Blocked by: T-01, T-02
Status: resolved

- [x] `AuthSwitcher`: satu route dua panel slide (`/login`, `/register` tetap ada); panel lama
      keluar 420ms, panel baru masuk searah; fokus ke judul panel baru; `callbackUrl` dijaga;
      sinkron dengan perubahan URL dari luar (bookmark/back)
- [x] `OAuthButtons`: Google + GitHub, disabled + "Segera hadir" sampai P3; ikon brand SVG sendiri
      (lucide menghapus ikon brand)
- [x] `TaskCard`: kartu putih di atas kolom plate — judul 2 baris, badge prioritas
      (`--priority-*` baru), meta (avatar inisial, due, komentar/lampiran), ikon status
- [x] `BoardPreview` rombak memakai `TaskCard`; kartu dealt di dalam kolom
- [x] Gerak: `auth-slide` (utama), `plate-deal`, `card-deal` — semua di bawah
      `prefers-reduced-motion: no-preference`
- [x] `DESIGN-SYSTEM.md` v2.1: token prioritas, komponen TaskCard/OAuth, §5.1 slide, §9 Gerak;
      berkas `DESIGN-SYSTEM.v1-superseded.md` digabung ke bagian "Riwayat desain" lalu dihapus
- [x] Test: AuthSwitcher (3), OAuthButtons, TaskCard — total suite 28 hijau
- [x] Kontras badge prioritas terukur: LOW 6.16 / MEDIUM 8.98 / HIGH 5.19 (light), lolos semua

## Comments
lucide-react tidak lagi mengekspor ikon brand (`Github` dihapus di v1.94) → marka Google & GitHub
digambar sebagai SVG sendiri. `callbackUrl` dibaca di mount (state), bukan saat render, supaya
SSR dan client cocok (tidak ada hydration mismatch).
