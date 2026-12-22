# T-03 — DB client + Auth.js v5 + proxy

Blocked by: T-01
Status: resolved

- [x] `src/server/db.ts`: singleton PrismaClient + PrismaPg adapter, global cache di dev
- [x] `src/server/auth.config.ts` (tanpa adapter; JWT 7 hari; callback jwt/session id+role)
- [x] `src/server/auth.ts` (PrismaAdapter + authorize via service) + route `api/auth/[...nextauth]`
- [x] `src/proxy.ts`: tanpa sesi → `/login?callbackUrl=`; login di `/login|/register` → `/dashboard`
