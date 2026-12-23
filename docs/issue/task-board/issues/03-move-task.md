# 03 — Pindah status: drag, tombol, dan menu

Status: resolved

## What to build

Kartu berpindah lajur lewat drag, tombol ←/→, atau menu "Pindahkan ke", dan langsung terlihat.

Blocked by: 02

## Acceptance criteria

- [x] Transisi mengikuti tabel di spec; yang tidak sah → 400 dengan pesan jelas.
- [x] To Do → Done ditolak untuk Member dan diterima untuk Admin.
- [x] Dua orang memindahkan kartu yang sama: yang kedua mendapat 409 dan papan dimuat ulang.
- [x] Kegagalan mengembalikan kartu ke lajur semula dengan pemberitahuan.
- [x] Saat drag, lajur yang tidak boleh dituju tampak tidak aktif.
- [x] Bisa penuh dengan keyboard dan sentuh; fokus mengikuti kartu; perpindahan diumumkan ke
      pembaca layar.
- [x] `updated_at` berubah.

## Comments

Drag mouse dan keyboard diuji E2E; drag sentuh dan rollback 409 dicoba lewat emulasi sentuh, belum di perangkat sungguhan.
