# DOMAIN — Task Management

Dokumentasi domain: istilah, entitas, aturan bisnis, dan catatan keputusan (ADR).
Sumber kebenaran skema: `docs/database/SCHEMA.dbml`.

## 1. Istilah (glossary)

| Istilah       | Arti                                                                                 |
| ------------- | ------------------------------------------------------------------------------------ |
| Project       | Wadah kerja yang dimiliki satu user, berisi banyak task dan anggota                 |
| Member        | User yang ditambahkan ke project; punya akses ke task di dalamnya                    |
| Owner         | Pembuat project; otomatis jadi member dengan role `OWNER`, boleh kelola anggota     |
| Task          | Unit pekerjaan di dalam project; punya status, prioritas, assignee, dan lampiran     |
| Assignee      | User yang ditugaskan mengerjakan task (boleh null = belum ada yang 맡ang)           |
| Status        | Posisi task dalam alur: `TODO` → `IN_PROGRESS` → `IN_REVIEW` → `DONE`                |
| Priority      | Prioritas task: `LOW` / `MEDIUM` / `HIGH`                                            |
| Attachment    | File yang dilampirkan ke task; file-nya di Cloudinary, metadata-nya di DB             |
| Role          | Peran sistem: `ADMIN` (kelola user) atau `MEMBER` (operasional harian)                |
| Permission    | Otorisasi granular milik role; disimpan di tabel `permissions` + pivot `role_permissions` |
| Session       | Sesi login berbasis JWT pada cookie httpOnly                                          |

## 2. Aturan bisnis

1. **Satu task hanya punya satu project.** Task tanpa project tidak valid.
2. **Akses project terbatas** — user hanya dapat melihat dan mengubah task dari project tempat
   ia menjadi anggota. Admin melihat semua project.
3. **Transisi status** maju satu langkah dan mundur bebas; `IN_REVIEW` opsional, jadi
   `IN_PROGRESS` → `DONE` diizinkan. Admin sistem boleh memindahkan bebas.
4. **Assignee harus anggota project.** Task tidak bisa di-assign ke user di luar project;
   menghapus anggota mengosongkan assignee task miliknya di project itu.
5. **Lampiran maksimal 2 MB**, 10 per task, dan tipe yang diizinkan: PDF, PNG, JPG, DOCX. Aturan
   ditegakkan di server. Semua anggota project bisa membukanya; hanya pengunggah, owner project,
   atau Admin yang bisa menghapusnya.
6. **Hapus project** menghapus seluruh task, attachment, dan keanggotaan di dalamnya
   (cascade), termasuk file di Cloudinary.
7. **Hapus user** tidak menghapus pekerjaannya: project, task buatan, dan lampiran dialihkan ke
   Admin yang menghapus, dan task yang ditugaskan kepadanya menjadi tanpa assignee. Admin tidak
   bisa menghapus akunnya sendiri.
8. **Password tidak pernah ditampilkan kembali** dan hanya disimpan sebagai hash.
9. **Satu email = satu user.** Akun OAuth yang email-nya sudah terdaftar akan
   ditautkan ke user tersebut, bukan membuat user baru. Bila akun itu punya password, password dan
   semua sesinya dihapus: email saat mendaftar tidak diverifikasi, sedangkan provider memverifikasinya.

## 3. Entitas & hubungan

```
User 1—N Project (owner)
User N—N Project (melalui ProjectMember)
User 1—N Task (created_by / assignee)
Project 1—N Task
Task 1—N Attachment
Role N—N Permission (melalui RolePermission)
User N—1 Role
User 1—N Account (OAuth)
User 1—N RefreshToken
```

## 4. State model

### Task
```
TODO ──▶ IN_PROGRESS ──▶ IN_REVIEW ──▶ DONE
  ▲            │             │            │
  └────────────┴─────────────┴────────────┘   (kembali: reopened oleh Admin/Member)
```

| Dari | Boleh ke |
| --- | --- |
| `TODO` | `IN_PROGRESS` |
| `IN_PROGRESS` | `TODO`, `IN_REVIEW`, `DONE` |
| `IN_REVIEW` | `TODO`, `IN_PROGRESS`, `DONE` |
| `DONE` | `TODO`, `IN_PROGRESS`, `IN_REVIEW` |

Setiap transisi memicu pencatatan `updated_at`; riwayat transisi penuh (audit trail)
belum ada di v1.

### Registrasi
```
DRAFT ──▶ ACTIVE (email/password terisi atau OAuth teraut)
```

## 5. Glossary istilah teknis

| Istilah       | Penjelasan                                                           |
| ------------- | -------------------------------------------------------------------- |
| DTO           | Objek hasil serialisasi ke client; tidak memuat field sensitif              |
| Repository    | Lapisan query Prisma tanpa pengetahuan HTTP/session                 |
| Service       | Lapasan aturan bisnis + otorisasi                                   |
| Guard         | Fungsi penentu akses (mis. `requireProjectMember`)                  |
| Envelope      | Bentuk respons `{ success, data }` / `{ success, error }`           |

## 6. Catatan keputusan (ADR)

### ADR-001 — Role disimpan sebagai tabel, bukan enum
**Konteks:** tabel role masih mungkin bertambah (mis. `VIEWER`).
**Keputusan:** tabel `roles` + `permissions` + pivot `role_permissions`.
**Konsekuensi:** lebih banyak tabel dan query, tapifleksibel. Two role bawaan
(`ADMIN`, `MEMBER`) di-seed.

### ADR-002 — Project memiliki owner_id dan project_members terpisah
**Konteks:** satu project bisa dikerjakan banyak user.
**Keputusan:** `projects.owner_id` menunjuk pembuat; keanggotaan lain ada di `project_members`.
**Konsekuensi:** pengecekan akses cukup satu join; penghapusan user tidak merusak proyek.

### ADR-003 — Attachment disimpan di object storage, bukan di database
**Konteks:** file 2 MB tidak ideal disimpan di PostgreSQL.
**Keputusan:** file di Cloudinary, metadata di tabel `attachments` (`public_id`, `url`, `mime_type`, `size_bytes`).
**Konsekuensi:** row DB tetap kecil; penghapusan file harus dipanggil saat attachment dihapus.

### ADR-004 — Task memakai enum status, bukan string bebas
**Konteks:** string bebas_typos dan sulit divalidasi.
**Keputusan:** enum `task_status` di DB + enum TypeScript di kode.
**Konsekuensi:** nilai status baru butuh migrasi.

### ADR-005 — Sesi JWT di cookie httpOnly
**Konteks:** cookie httpOnly tidak bisa dibaca JavaScript (mitigasi XSS).
**Keputusan:** Auth.js v5 strategy JWT, cookie sameSite lax, secret via `AUTH_SECRET`.
**Konsekuensi:** logout harus menghapus cookie di sisi server; refresh token disimpan hashed
di tabel `refresh_token`.
