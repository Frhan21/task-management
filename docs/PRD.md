# PRD — Task Management

Dokumen kebutuhan produk untuk aplikasi task management kolaboratif.
Versi: 1.0 · Terakhir diperbarui: 2026-06-01

## 1. Ringkasan

Aplikasi web task management untuk tim kecil: pengguna membuat **project**, menambah **anggota**,
membuat **task** dengan lampiran file, lalu memindahkan task melalui alur status
**To Do → In Progress → Done**. Mendukung login email/password maupun OAuth (Google, GitHub),
dengan dua peran: **Admin** dan **Member**.

## 2. Tujuan

1. Menyediakan satu tempat truth untuk status pekerjaan sebuah tim.
2. Mengurangi meeting: status task terlihat tanpa perlu saling menanyakan.
3. Menunjukkan kemampuan membangun aplikasi fullstack: auth, RBAC, upload file, UI responsif.

## 3. Pengguna & Peran

| Peran    | Definisi                            | Hak akses                                                                 |
| -------- | ----------------------------------- | -------------------------------------------------------------------------- |
| Admin    | Admin sistem / owner project        | Semua fitur Member + kelola user, kelola role, hapus project/task orang lain |
| Member   | Pengguna yang stabbed ke project     | Lihat & kelola task dalam project yang ia ikuti, unggah lampiran          |

Hak akses detail:

| Aksi                          | Admin | Member |
| ----------------------------- | :---: | :----: |
| Register / login              |  ✅   |   ✅   |
| Buat project                  |  ✅   |   ✅   |
| Tambah/ubah/hapus anggota     |  ✅   |   ❌   |
| Buat/ubah/hapus task          |  ✅   |   ✅ (di project sendiri) |
| Ubah status task              |  ✅   |   ✅ (di project sendiri) |
| Upload lampiran               |  ✅   |   ✅   |
| Hapus user / ubah role user   |  ✅   |   ❌   |
| Lihat semua project           |  ✅   |   ❌ (hanya project yang diikuti) |

Sumber kebenaran hak akses: tabel `roles` + `permissions` + pivot `role_permissions`.
Pemeriksaan dilakukan di service layer, bukan hanya UI.

## 4. Kebutuhan Fungsional

| ID     | Fitur                                                  | Detail                                                                                                              |
| ------ | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| F-01   | Registrasi & login email/password                      | Username, email, nama, password (minimal 8 karakter). Password di-hash bcrypt/argon2, tidak pernah disimpan polos.     |
| F-02   | Login OAuth                                            | Masuk via Google atau GitHub. Akun OAuth yang email-nya belum terdaftar otomatis dibuat (email + provider id unik).   |
| F-03   | Sesi & logout                                           | JWT di cookie httpOnly + refresh token. Refresh token disimpan hashed di tabel `refresh_token` dan bisa dicabut.         |
| F-04   | Role & permission                                       | Dua role bawaan: `ADMIN` dan `MEMBER`. Penambahan role baru tidak di_vokasi di v1.                                      |
| F-05   | CRUD Project                                           | Nama, deskripsi. Owner otomatis jadi anggota dengan role `OWNER`. Project menampilkan daftar task di dalamnya.          |
| F-06   | Manajemen anggota project                                | Owner/Admin menambah anggota (via email terdaftar) dan menghapus anggota.                                              |
| F-07   | CRUD Task                                               | Judul, deskripsi, assignee, prioritas, due date, status. Hanya anggota project yang bisa menambah/mengubah task.            |
| F-08   | Pergerakan status task                                   | To Do → In Progress → In Review → Done. `IN_REVIEW` bersifat opsional (di luar brief, mengikuti design reference); transisi hanya ke status yang valid. Setiap transisi tercatat di `updated_at`. |
| F-09   | Lampiran file                                            | Unggah file opsional pada task (PDF/PNG/JPG/DOCX, maks 2 MB), disimpan di Cloudinary, metadata di tabel `attachments`.     |
| F-10   | Board kanban                                            | Empat kolom status (To Do, In Progress, In Review, Done) menampilkan kartu task. Drag-and-drop untuk memindahkan kartu (fallback: tombol pada kartu). |
| F-11   | Pencarian & filter                                       | Cari task berdasarkan judul/deskripsi, filter berdasarkan assignee, prioritas, dan status.                                |
| F-12   | Dashboard                                                 | Ringkasan jumlah task per status, task yang mendekati due date, dan task milik user yang sedang logged in.               |
| F-13   | Responsive & state UI                                    | Layout menyesuaikan mobile/tablet/desktop. Setiap daftar punya state loading, error, dan kosong yang eksplisit.            |

Di luar ruang lingkup v1: notifikasi real-time, chat komentar task, subtask, export,-i18n, billing.

## 5. Alur Utama

**Alur 1 — Daftar & masuk**

1. Pengguna buka `/register`, isi username/email/nama/password.
2. Server validasi (Zod), cek unik email/username, hash password, simpan user dengan role `MEMBER`.
3. Auth.js membuat sesi JWT pada cookie httpOnly.
4. Redirect ke dashboard.

**Alur 2 — Masuk via OAuth**

1. Pengguna klik tombol Google/GitHub di `/login`.
2. Callback Auth.js mengembalikan profil (email, nama, avatar).
3. Service mencari `accounts` berdasarkan `(provider, provider_account_id)`.
4. Jika tidak ada, cari user berdasarkan email → buat `accounts`. Jika email juga tidak ada, buat user + `accounts`.
5. Sesi dibuat, redirect ke dashboard.

**Alur 3 — Membuat task & mencari**

1. Pengguna masuk ke `/projects/[id]`.
2. Klik "Create task" → form (judul, deskripsi, assignee, prioritas, due date).
3. Submit → POST `/api/v1/tasks` dengan validasi Zod + cek keanggotaan project.
4. Task muncul di kolom sesuai status.

**Alur 4 — Upload lampiran**

1. Dari modal task, pilih file.
2. Client validasi ukuran (maks 2 MB) dan tipe.
3. Server menerima `multipart/form-data`, memverifikasi ulang ukuran & MIME, mengunggah ke Cloudinary.
4. Metadata disimpan ke `attachments`; task menampilkan chip lampiran.

**Alur 5 — Progres task**

1. User drag kartu ke kolom lain (atau menekan tombol panah status).
2. Client PATCH `/api/v1/tasks/[id]/status`.
3. Server memvalidasi transisi dan keanggotaan, lalu menyimpan.

## 6. Kebutuhan Non-Fungsional

| Aspek         | Target                                                                            |
| ------------- | --------------------------------------------------------------------------------- |
| Performa     | Halaman board tampil < 2 detik pada data 100 task/project, pagination server-side.  |
| Keamanan     | Password hash, cookie httpOnly + sameSite, validasi Zod di server, cek otorisasi per request, batas ukuran & tipe upload. |
| Aksesibilitas| Navigasi keyboard, kontras teks ≥ 4.5:1, label pada form, audit axe di e2e.           |
| Responsif    | Sidebar jadi drawer di < 1024px; board bisa di-scroll horizontal.                 |
| Observability| Error log terstruktur (tanpa data sensitif), health check endpoint.                 |
| Kualitas     | Typecheck, lint, unit/integration test (Vitest), e2e (Playwright) hijau.           |

## 7. Model Data (ringkas)

Lihat `docs/database/SCHEMA.dbml` (kanonis) dan `docs/ARCHITECTURE.md §5` untuk ERD.

Entitas: `users`, `accounts`, `roles`, `permissions`, `role_permissions`, `refresh_token`,
`projects`, `project_members`, `tasks`, `attachments`.

## 8. Privasi Data

- `password_hash` tidak pernah keluar dari server.
- Kolom `refresh_token.token_hash` hanya menyimpan hash, bukan token mentah.
- Data anggota project hanya terlihat oleh anggota project tersebut; Admin melihat semua.
- Endpoint task/project selalu memfilter berdasarkan keanggotaan user yang sedang login.

## 9. Akun Demo (seed)

| Peran  | Email                 | Password   |
| ------ | --------------------- | ---------- |
| Admin  | admin@demo.dev        | Admin123!  |
| Member | member@demo.dev       | Member123! |

Seed juga membuat 1 project contoh, 2 anggota, dan 6 task pada ketiga status.
