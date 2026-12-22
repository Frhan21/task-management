# Auth UI + Design System v2

## Konteks
P2 backend sudah jalan (register/login API, Auth.js, proxy), tetapi belum ada antarmuka:
`/login` dan `/register` masih 404 dan token warna masih default shadcn (abu-abu, tanpa
kepribadian). Beberapa token pun tidak terhubung — `--font-sans` di `globals.css` merujuk
dirinya sendiri sehingga font aplikasi tidak pernah terpakai.

## Solusi
Arah visual baru "Buku Kerja Tim": kertas krem + tinta hitam, warna terkurasi hanya di dalam
plate status, tipografi Bricolage Grotesque (display) + Hanken Grotesk (isi). Referensi:
screenshot "intelly" (panel tinta, krem, plate pastel). `docs/DESIGN-SYSTEM.md` v1 (weihū:
sidebar putih, aksen ungu, Inter) digabung ke bagian Riwayat — disetujui user.

Alternatif yang ditolak: mempertahankan palet ungu/Inter (konflik dengan brief gambar),
dan memakai gradient kartu seperti v1 (terasa generik, melanggar craft floor).

## Acceptance Criteria
- [x] `globals.css`: token baru light + dark, plate status, font terhubung benar
- [x] Font: Bricolage Grotesque (display), Hanken Grotesk (isi), JetBrains Mono — self-hosted via next/font
- [x] Dark mode: palet gelap turunan, semua pasangan teks ≥ 4.5:1
- [x] Halaman `/login` & `/register` dengan validasi per field, loading, dan pesan error
- [x] Register → sesi otomatis; login → redirect `callbackUrl`
- [x] Root `/` redirect ke `/login`; halaman auth dilindungi proxy
- [x] Kontras terukur (script, bukan asumsi); screenshot 1440 & 390, light & dark
- [x] `typecheck`, `lint`, `test` hijau; `impeccable detect` bersih

## Dampak
`src/app/globals.css`, `src/app/layout.tsx`, `src/components/theme-provider.tsx`,
`src/components/ui/{button,input}.tsx`, `src/app/(auth)/**`,
`src/components/features/auth/**`, `docs/DESIGN-SYSTEM.md` (+ arsip v1), `DESIGN.md`,
`.impeccable/design.json`, `PRODUCT.md`, script `scripts/{shots,contrast,build-design-json}.ts`.

## Risiko & Mitigasi
- Font diunduh saat build → butuh internet sekali saat build; di-cache Vercel.
- `/dashboard` belum ada → setelah register, redirect berakhir di 404 (diketahui, P5).
- Dark mode baru diverifikasi pada halaman auth → audit penuh di P10.
