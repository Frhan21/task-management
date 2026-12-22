# T-02 — Halaman login & register

Blocked by: T-01
Status: resolved

- [x] `(auth)/layout.tsx`: panel tinta (marka, headline, preview 4 plate) + kolom form
- [x] `(auth)/login/page.tsx` & `(auth)/register/page.tsx` (searchParams di dalam Suspense)
- [x] `login-form.tsx` / `register-form.tsx`: react-hook-form + zodResolver, pesan per field
- [x] Register: `apiPost("/auth/register")` → `signIn("credentials")` → redirect callbackUrl
- [x] Login: `signIn("credentials", { redirect:false })` → pesan generik saat gagal
- [x] Root `/` → redirect `/login`
- [x] Test RTL: validasi per field, error 409 per field, sukses → redirect

## Comments
`searchParams` di luar `<Suspense>` memblokir prerender (terdeteksi lewat log dev) — sudah
diperbaiki dengan Suspense di kedua halaman.
