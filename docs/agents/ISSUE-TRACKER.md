# ISSUE-TRACKER — Task Management

Aturan pelacakan task internal (bukan GitHub Issues). Spec & ticket disimpan lokal di
`docs/issue/<feature-slug>/`.

## 1. Kapan wajib buat folder issue

- Task menyentuh > 1 layer (schema + service + API/UI), atau
- Ada keputusan desain/arsitektur yang perlu dicatat, atau
- Bug yang perlu rekam reproduksi & akarnya.

Task sepele (typo, rename file, penyesuaian gaya kecil) tidak perlu.

## 2. Struktur folder

```
docs/issue/<feature-slug>/
├── spec.md      # deskripsi fitur, acceptance criteria, keputusan
└── tickets.md   # daftar ticket kecil + status
```

`feature-slug` memakai kebab-case: `task-attachment`, `oauth-login`, `kanban-board`.

## 3. Format `spec.md`

```md
# <Judul Fitur>

## Konteks
Kenapa fitur ini perlu;problem yang diselesaikan.

## Solusi
Pendekatan yang dipilih + alternatif yang dipertimbangkan dan alasan penolakannya.

## Acceptance Criteria
- [ ] kriteria yang bisa diuji

## Dampak
Schema (migration?), API, UI, test, dokumentasi.

## Risiko & Mitigasi
```

## 4. Format `tickets.md`

```md
| ID    | Judul                     | Status |<Type notes> |
| ----- | ------------------------- | ------ | ---- |
| T-01  | Tambah kolom `sort_order` | Done   | migration + model |
```

Tambahkan blok catatan di bawah tabel bila ada keputusan atau temuan.

## 5. Alur kerja

1. Fact-finding — baca `docs/PRD.md` & `docs/IMPLEMENTATION-PLAN.md`, cek kode yang ada.
2. Rename/lipat issue lama bila perlu — jangan dihapus, tambahkan note "superseded by …".
3. Kerjakan per fase P0–P11 dari `docs/IMPLEMENTATION-PLAN.md`.
4. Update issue bila scope berubah (di commit yang sama).
5. Tutup issue saat acceptance criteria terpenuhi + test hijau.

## 6. Git

Agent tidak boleh commit/push tanpa persetujuan eksplisit user
(lihat `AGENTS.md` § Git & GitHub). Dokumentasi ikut berubah di commit yang sama.
