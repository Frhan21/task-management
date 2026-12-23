# 03 — Reskin layar fitur

Status: resolved

## What to build

Board kanban, kartu task, filter, dialog, lampiran, project, settings, dan auth mengikuti token baru.

Blocked by: 01, 02

## Acceptance criteria

- [x] Kolom board dan kartu memakai token status baru; status tetap dengan ikon + label.
- [x] Panel kiri auth hijau gelap; form auth memakai input baru.
- [x] Test komponen & e2e hijau.

## Comments

Board, kartu task, filter, project, anggota, settings, lampiran, dan auth (panel kiri hijau) direskin. `TASK_STATUSES` kini membawa ikon + tinta. Panel auth harus muat di 1280×720 dan 1375×730 karena panel yang meluap menyerap Tab pertama; breakpoint preview diturunkan ke 33rem. e2e: satu test task dibuat menunggu PATCH ke In Review sebelum reload (race antrean mutation pada DB remote).
