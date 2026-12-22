# T-05 — Fetcher axios client & server

Blocked by: T-04
Status: resolved

- [x] `src/lib/api/client.ts`: baseURL `/api/v1`, interceptor unwrap envelope → `ApiError`
- [x] `src/server/http/api-client.ts`: baseURL absolut (`AUTH_URL`), forward cookie `next/headers`
- [x] `apiGet/apiPost` + `serverApiGet/serverApiPost`

Catatan: fetcher diverifikasi lewat `POST /api/v1/auth/register` via curl (201/409/400 terverifikasi
end-to-end). Forward cookie di server fetcher belum diuji runtime karena belum ada endpoint
ber-sesi; akan terverifikasi saat endpoint `/api/v1/me` (fase berikutnya).
- [x] Verifikasi lewat `POST /api/v1/auth/register` (client & server)
