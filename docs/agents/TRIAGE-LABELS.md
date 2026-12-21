# TRIAGE-LABELS — Task Management

Label status untuk ticket di `docs/issue/<feature-slug>/tickets.md` (dan cerminan bila
dipakai untuk GitHub Issue/label nanti).

## 1. Status ticket

| Label        | Arti                                                        | Lane   |
| ------------ | ----------------------------------------------------------- | ------ |
| `backlog`    | Sudah diketahui, belum masuk scope iterasi ini               | future |
| `ready`      | Spec jelas, siap dikerjakan                                | ready  |
| `in-progress`| Sedang dikerjakan                                           | doing  |
| `blocked`    | Tertahan (menunggu keputusan/dependensi)                    | doing  |
| `review`     | Selesai, menunggu verifikasi                               | review |
| `done`       | Selesai & terverifikasi (test hijau, AC terpenuhi)          | done   |
| `wontfix`    | Tidak dikerjakan, alasannya dicatat                         | closed |
| `invalid`    | Bukan bug / di luar lingkup aplikasi                       | closed |

## 2. Label tipe

| Label         | Arti                                          |
| ------------- | --------------------------------------------- |
| `feature`     | Fitur baru                                   |
| `bug`         | Perbaikan perilaku salah                      |
| `refactor`    | Ubah struktur tanpa ubah perilaku             |
| `docs`        | Hanya dokumentasi                            |
| `test`       | Test / coverage                                              |
| `chore`       | Tooling, dependensi, konfigurasi             |
| `security`    | Menyentuh auth, otorisasi, atau data sensitif |
| `a11y`        | Perbaikan aksesibilitas                      |

## 3. Label prioritas

`p0` (blokir demo) · `p1` (inti requirement) · `p2` (pendamping) · `p3` (nice to have).

## 4. Aturan triage

- Satu ticket = satu hasil yang bisa diverifikasi (bukan "bikin halaman dashboard" tanpa AC).
- Tiket `blocked` wajib menyebut apa yang dibutuhkan dan siapa yang bisa memutuskan.
- Label `done` hanya setelah acceptance criteria tercentang dan test hijau.
- Bug tanpa langkah reproduksi → label `invalid` + note, atau `ready` setelah direproduksi.
- `wontfix`/`invalid` wajib diberi alasan satu kalimat.

## 5. Pelacakan

Status ticket disimpan di tabel `tickets.md` pada folder issue terkait. Ringkasan per label
tidak perlu index terpisah — baca langsung folder `docs/issue/`.
