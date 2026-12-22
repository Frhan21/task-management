# OAuth Google/GitHub + Sesi Refresh Token (P3)

## Konteks

Fase P3: login sosial Google & GitHub. Tabel `accounts` (P1) diisi oleh alur OAuth, akun baru
otomatis dibuat saat email belum terdaftar, dan ditautkan ke user yang email-nya sudah ada
(PRD F-02, DOMAIN §2.9). Keputusan tambahan dari sesi perancangan: refresh token masuk P3
(model "session pendek + rotasi", berlaku untuk semua jalur login) — kriteria §7 "logout
mencabut refresh_token" kini diimplementasikan di sini.

## Solusi

- **Adapter kustom** `src/server/auth-adapter.ts` menggantikan `@auth/prisma-adapter`. Adapter
  bawaan tidak cocok: ia mengharapkan model `Session`/`VerificationToken`, field
  `image`/`emailVerified` pada User, dan menulis `linkAccount` dengan key snake_case, sementara
  skema kita mewajibkan `roleId` + `username` dan memakai `@map` camelCase. Adapter kustom hanya
  mengimplementasikan method yang dipakai strategi JWT: `getUserByAccount`, `getUserByEmail`,
  `createUser` (delegasi ke service), `linkAccount`.
- **Penautan via email**: `allowDangerousEmailAccountLinking: true` pada kedua provider, karena
  `signIn` callback menolak profil dengan email tidak terverifikasi. Google mengirim
  `email_verified`; GitHub bawaan mengambil email publik tanpa cek verifikasi, jadi `userinfo`
  dioverride memakai `/user/emails` (email primary + flag `verified`).
- **Pembuatan user OAuth** di service (`oauth-service.ts`): role Member, `passwordHash` tetap
  null, `avatarUrl` dari profil, username diturunkan dari nama/email lalu diberi suffix acak bila
  tabrakan (P2002; email duplikat tetap ditolak 409).
- **Token provider tidak disimpan** (keputusan): `linkAccount` hanya menulis
  provider/providerAccountId/type/scope. v1 tidak memanggil API provider atas nama user.
- **Sesi pendek + rotasi refresh** (`refresh-token-service.ts`): cookie JWT tetap 7 hari sebagai
  amplop; `rfe` (epoch kedaluwarsa) membatasi sesi aktif 15 menit. Saat `rfe` lewat, `jwt`
  callback merotasi refresh token: revoke token lama (conditional update), terbitkan baru,
  perpanjang `rfe`. Hash SHA-256 disimpan di `refresh_token.token_hash`; raw token hanya hidup
  di dalam JWE cookie.
- **Grace rotasi 30 detik**: request paralel yang kalah race memakai token lama yang baru
  direvoke → diabaikan tanpa error (pemenang belum sempat men-set cookie ke browser). Di luar
  grace, pakai-ulang token lama dianggap replay → semua refresh token user dicabut + `err`
  ditandai di token.
- **Logout**: `events.signOut` (dipanggil action signout dengan token JWT, terverifikasi di
  beta.32) mencabut refresh token lewat raw token di dalam JWE.
- **Sesi mati**: `err` pada token membuat `proxy.ts` memperlakukan user sebagai belum login.

## Acceptance Criteria

- [ ] Login Google/GitHub email baru → user + `accounts` dibuat tanpa duplikat (test).
- [ ] Login OAuth email sudah terdaftar → memakai user yang sama, row `accounts` ditautkan.
- [ ] Email provider tidak terverifikasi → ditolak (`AccessDenied`), tidak dibuat user.
- [ ] `accounts` tidak menyimpan access_token/refresh_token/id_token provider.
- [ ] Sesi idle > 15 menit → jwt callback merotasi refresh token dan perpanjang sesi.
- [ ] Pakai-ulang refresh token lama di luar grace → semua token user dicabut.
- [ ] Logout → `refresh_token.revoked_at` terisi.
- [ ] `typecheck`, `lint`, `test` hijau; smoke manual login Google & GitHub di localhost.

## Dampak

`src/server/auth.config.ts`, `src/server/auth.ts`, `src/server/auth-adapter.ts` (baru),
`src/server/services/{oauth,refresh-token}-service.ts` (baru), `src/server/repositories/user-repository.ts`,
`src/types/next-auth.d.ts`, `src/proxy.ts`, komponen auth (OAuthButtons aktif + banner error),
deps (`@auth/prisma-adapter` dilepas), ROADMAP/IMPLEMENTATION-PLAN.

## Risiko & Mitigasi

- Uji coba OAuth butuh kredensial console di `.env.local` — test otomatis memakai DB integrasi
  dengan data prefix `test_`; smoke manual dilakukan user dengan kredensial dev.
- Race rotasi → conditional `updateMany` + grace 30s; replay di luar grace mencabut semua token.
- GitHub callback hanya satu per OAuth App → produksi wajib OAuth App terpisah (dicatat di ROADMAP).
- Amplop cookie 7 hari membatasi umur sesi maksimal meski refresh masih berlaku — diterima untuk v1.
