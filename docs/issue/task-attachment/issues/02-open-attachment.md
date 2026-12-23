# 02 — Buka lampiran

Status: resolved

## What to build

Anggota membuka PDF dan gambar di tab baru, dan mengunduh DOCX dengan nama aslinya.

Blocked by: 01

## Acceptance criteria

- [x] Non-anggota → 403, tanpa sesi → 401.
- [x] URL Cloudinary tidak muncul di response mana pun.

## Comments

PDF dan PNG dicek tampil di Chrome dengan header CSP yang dipakai route.
