# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Tim kecil (3–10 orang) yang bekerja harian di desktop. Dua peran: **Admin** (kelola user,
role, dan seluruh project) dan **Member** (kelola task di project yang ia ikuti). 使用 utama
adalah operasional harian, bukan kunjungan sesaat.

## Product Purpose

Menyediakan satu tempat truth untuk status pekerjaan sebuah tim: project, anggota, dan task
berlalu melalui status **To Do → In Progress → In Review → Done** di papan kanban. Kesuccesan
terlihat dari status task yang terbaca tanpa perlu saling menanyakan, dan jumlah meeting
status berkurang.

Posisi produk ini adalah **demo fullstack showcase**: proyek ini membangun dan memamerkan
seluruh lapisan teknis (auth, RBAC, upload file, board kanban, filter, dashboard) sekaligus
tetap menjadi aplikasi yang benar-benar dapat dipakai. Keindahan visual dan kelengkapan
fitur adalah bagian dari-job, bukan hiasan.

## Positioning

Mekanisme pembeda: papan kanban empat status dengan **keanggotaan project sebagai satu-satunya
gerbang data** — daftar task dan project selalu difilter di query berdasarkan keanggotaan, bukan
disaring setelah diambil, sehingga setiap layar otomatis menunjukkan hanya apa yang boleh
dilihat user tersebut.

## Capabilities

- Autentikasi email/password (register, login, logout) dan OAuth Google/GitHub (P3).
- Peran dan permission (`roles`, `permissions`, pivot `role_permissions`), ditegakkan di service.
- CRUD project dan anggota project; owner otomatis menjadi anggota role `OWNER`.
- CRUD task dengan status, prioritas, assignee, due date, lampiran (Cloudinary, maks 2 MB).
- Papan kanban empat kolom dengan drag-and-drop dan fallback keyboard.
- Pencarian, filter, dan dashboard ringkasan dengan paginasi server-side.

## Terminology

Product, project, task, anggota (member), status, prioritas, lampiran, peran, permission.
Status task: `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`. Prioritas: `LOW`, `MEDIUM`, `HIGH`.
Role project: `OWNER`, `MEMBER`. Role sistem: `Admin`, `Member`.

## Constraints

- **Bahasa Indonesia untuk seluruh UI** — seluruh copy antarmuka berbahasa Indonesia.
- Nama produk tetap **"Task Management"**.
- Aksesibilitas: kontras teks ≥ 4.5:1, target klik ≥ 40px, navigasi keyboard penuh, status
  tidak pernah ditanda hanya dengan warna.
- Tanpa notifikasi real-time, chat, subtask, export, i18n, dan billing di v1.
- Data pribadi keluar dari server hanya lewat DTO; `password_hash` tidak pernah keluar.

## Brand Commitments

- Bahasa Indonesia, nada lugas tanpa formalitas berlebihan, tanpa tanda seru berlebihan.
- Ikon dari satu pustaka (lucide-react) dengan satu ketebalan dan satu skala.
- Pengembang (developer) sebagai pengguna utama saat build: kode harus dibaca dan
  dijalankan, bukan hanya dilihat.

## Open Decisions

- Verifikasi email belum masuk v1.
- Refresh token custom belum dipakai (v1: JWT 7 hari).
- Nama executable aplikasi desktop belum diputuskan.
