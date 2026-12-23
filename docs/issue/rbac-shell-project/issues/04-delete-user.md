# 04 — Admin menghapus user

Status: resolved

## What to build

Admin menghapus user; project, task, dan lampirannya beralih ke Admin tersebut.

Blocked by: 03

## Acceptance criteria

- [x] Tidak ada project atau task yang hilang; Admin menjadi OWNER project yang dialihkan.
- [x] Assignee task dikosongkan.
- [x] Kegagalan di tengah membatalkan seluruh perubahan.
- [x] Menghapus diri sendiri ditolak 403.
- [x] User yang dihapus mendapat 401 pada request berikutnya.

## Comments

Pengalihan data dan rollback diuji di DB develop.
