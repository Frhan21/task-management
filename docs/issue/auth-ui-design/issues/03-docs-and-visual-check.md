# T-03 — Dokumentasi desain & verifikasi visual

Blocked by: T-01, T-02
Status: resolved

- [x] `PRODUCT.md` (product truth), `DESIGN.md` (token frontmatter + 8 section)
- [x] `.impeccable/design.json` (tonal ramp, motion, komponen) via `scripts/build-design-json.ts`
- [x] `docs/DESIGN-SYSTEM.md` ditulis ulang (v2); v1 digabung sebagai bagian Riwayat, berkas terpisah dihapus
- [x] Screenshot `.impeccable/review/`: login/register 1440 & 390, state error, dark mode
- [x] `impeccable detect` bersih pada file UI yang berubah
- [x] ROADMAP diperbarui

## Comments
Komposisi awal terlalu berongga (void besar di panel kiri, form mengambang atas) — diperbaiki
dengan memusatkan blok konten dan menambah jangkar bawah. Pemisahan panel hilang di dark mode —
diperbaiki lewat perbedaan `background` 0.185 vs `sidebar` 0.125.
