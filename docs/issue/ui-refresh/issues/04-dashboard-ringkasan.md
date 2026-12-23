# 04 — Dashboard ringkasan

Status: resolved

## What to build

`GET /api/v1/dashboard/summary` + tampilan dashboard: kartu statistik, grafik tenggat minggu ini, progress setengah donat, tenggat terdekat.

Blocked by: 01, 02

## Acceptance criteria

- [x] Ringkasan dibatasi keanggotaan di query; admin (`project:manage`) melihat semua.
- [x] Kartu statistik per status + total, sublabel dari data asli.
- [x] Grafik 7 hari dan progress memakai arsir untuk porsi kosong/belum.
- [x] State loading, error (+ coba lagi), empty (+ CTA).
- [x] Test integrasi service + test komponen.

## Comments

`GET /api/v1/dashboard/summary` (repo → service → route tipis), cakupan keanggotaan di query. UI: kartu statistik, grafik pil 7 hari, progress setengah donat, tenggat dekat, panel Project. Test integrasi (member vs `project:manage`, tanggal WIB) dan test komponen.
