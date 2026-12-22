| ID   | Judul                                             | Status | Catatan                                        |
| ---- | ------------------------------------------------- | ------ | ---------------------------------------------- |
| T-01 | Spec + desain sesi refresh                        | Done   | keputusan: adapter kustom, token kosong, rotasi |
| T-02 | `refresh-token-service` (issue/rotate/revoke)     | Done   | SHA-256, grace 30s, revoke-all saat replay     |
| T-03 | `oauth-service` createOAuthUser + username unik   | Done   | role Member, passwordHash null, avatar         |
| T-04 | Adapter kustom `auth-adapter.ts` + swap di auth.ts| Done   | 4 method; token provider tidak disimpan        |
| T-05 | Provider Google/GitHub + verified email + linking | Done   | override userinfo GitHub, signIn callback      |
| T-06 | jwt callback: rotasi + `err`; proxy cek `err`     | Done   | sesi lama P2 tanpa rfg dibiarkan sampai cookie habis |
| T-07 | Logout revoke via `events.signOut`                | Done   | UI tombol logout menyusul di P5 (Shell)        |
| T-08 | OAuthButtons aktif + callbackUrl + banner error   | Done   | error OAuth tampil di `/login`                 |
| T-09 | Test integrasi: refresh, oauth-service, adapter   | Done   | DB develop, prefix `test_`, cleanup afterAll   |
| T-10 | Update ROADMAP / IMPLEMENTATION-PLAN              | Done   | catatan keputusan sesi + adapter               |

## Catatan

- `@auth/prisma-adapter` dilepas dari deps (adapter kustom menggantikan).
- Smoke manual login Google/GitHub dilakukan user (butuh kredensial console dev).
