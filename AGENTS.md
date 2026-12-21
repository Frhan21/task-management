# AGENTS.md — Task Management

Aturan kerja agent untuk pengembangan aplikasi **Task Management**. Baca dokumen ini sebelum mengerjakan task apa pun.

## Sumber Kebenaran (baca dulu, sesuai kebutuhan)

| File                          | Isi                                                                                                                                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/PRD.md`                 | PRD: tujuan, ruang lingkup, kebutuhan fungsional (F-\*), peran & hak akses, alur utama                                                                                                      |
| `docs/IMPLEMENTATION-PLAN.md` | Rencana implementasi: fase P0–P11, matriks versi, desain auth, modul & endpoint, **acceptance criteria (§7)**, testing, keamanan, risiko, keputusan terbuka |
| `docs/ROADMAP.md`            | Checklist progres per fase P0–P11 (sumber kebenaran status pengerjaan — **jangan** tulis progres di README) |
| `docs/ARCHITECTURE.md`        | Arsitektur sistem, stack (dikunci), kebutuhan non-fungsional                                                                                                                                |
| `docs/database/SCHEMA.dbml`   | Skema database visual kanonis (selaras `docs/PRD.md` & `docs/IMPLEMENTATION-PLAN.md`)                                                    |
| `docs/DESIGN-SYSTEM.md`       | Token warna, tipografi, komponen UI                                                                                                                                                         |

## Workflow Agent (WAJIB)

1. **Fact-finding dulu** — baca file di atas yang relevan, cek env, cari dependensi di kode. Hal yang bisa dicari sendiri **jangan** ditanyakan ke user.
2. **Rencanakan** — tentukan `feature-slug` (kebab-case) untuk task. Kalau ada keputusan dengan trade-off nyata (pilihan library, skema DB, scope), konfirmasi ke user **sebelum** menulis kode.
3. **Implement** — kerjakan per fase sesuai `docs/IMPLEMENTATION-PLAN.md §2` (P0–P11). Setiap potongan kerja bersifat _tracer bullet_ vertikal: schema → service → API/UI → test. Jalankan typecheck sering; test suite penuh di akhir.
4. **Verifikasi & laporkan** — `npm run typecheck`, `lint`, `test`, `build` harus hijau. Tampilkan `git status` + `git diff --stat` + ringkasan hasil.
5. **Dokumentasi ikut berubah** — jika implementasi menyimpang dari/memperbarui PRD, skema, atau plan, perbarui file terkait di commit yang sama. Jangan ditunda.
6. **Pelacakan kerja** — untuk task multi-langkah, catat di `docs/issue/<feature-slug>/` (spec + ticket markdown lokal). Lihat `docs/agents/ISSUE-TRACKER.md`.

> Untuk fitur besar/belum jelas batasannya, mulai dengan interview ringkas ke user (klarifikasi kebutuhan, bukan fact-finding) sebelum membuat spec di `docs/issue/<feature-slug>/spec.md`.

## Git & GitHub (WAJIB)

> Agent **tidak boleh** melakukan aksi tulis ke git/GitHub secara otomatis. Berlaku di semua fase, tanpa kecuali.

### Dilarang (tanpa persetujuan eksplisit user di percakapan itu)

- `git commit` (termasuk `-a` / `--amend`) — setelah selesai, hanya tampilkan `git status` + `git diff --stat` dan tunggu user commit sendiri
- `git push`, `git push --force`, `--force-with-lease` — tanpa kecuali
- `git reset --hard`, `git rebase`, `git cherry-pick`, `git revert` pada branch yang sudah di-push atau `production`
- `gh issue create/comment/close`, `gh pr create/merge/review`, `gh label create` (CLI maupun MCP)
- Push workflow CI/CD, trigger deploy, menyalakan GitHub Action
- Membuat tag / release / `npm run release` tanpa persetujuan eksplisit

### Boleh (read-only)

`git status`, `git diff`, `git log`, `git show`, `git remote -v`, `git branch`, `git blame`; `gh issue view`, `gh pr view`, `gh repo view`, `gh api` (GET); fetch URL publik.

### Kalau sebuah langkah butuh commit/push

Berhenti dan minta persetujuan. Sebutkan command persisnya, branch tujuan, dan isi perubahan. Contoh: "Saya siap commit `feat: skema database alumni` ke branch `main` (12 file). Lanjut?" — "melanjutkan workflow" **bukan** izin commit.

### Lain-lain

- Jangan pernah commit file sensitif: `.env`, `.env.*` (kecuali `.env.example`), kredensial, token, `*.key`
- Kalau user minta commit, pakai Conventional Commits sesuai `commitlint.config.cjs`

## Stack

- **Framework**: Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict)
- **Styling/UI**: Tailwind CSS v4 + shadcn/ui (CSS variables), lucide-react, next-themes (light/dark)
- **Validasi/Form**: Zod 4 + react-hook-form (satu schema untuk form & API)
- **Data fetching**: halaman publik = Server Component + service; dashboard = axios + TanStack Query + TanStack Table v8 (pagination server-side)
- **Auth**: NextAuth/Auth.js v5 (Credentials + Google + GitHub), Prisma adapter, JWT di cookie httpOnly
- **DB**: Prisma ORM 7.10.1 (stabil, di-pin eksplisit — dist-tag `latest` menunjuk 8.x RC; generator `prisma-client` + `@prisma/adapter-pg`) + PostgreSQL
- **Media**: Cloudinary (lampiran task, foto profil)
- **Testing**: Vitest + React Testing Library + Playwright (axe untuk a11y)
- **Deploy**: Vercel + GitHub Actions · **Tooling**: ESLint 9 flat, Prettier, Husky, commitlint, Commitizen

Matriks versi terverifikasi: `docs/IMPLEMENTATION-PLAN.md §3`. Catatan kunci: `middleware.ts` → `proxy.ts`, `next lint` dihapus (pakai ESLint CLI), `revalidateTag` wajib 2 argumen, TanStack Table **pin v8** (bukan v9 alpha), Node target 22 (`.nvmrc`).

## Commands

| Command                   | Description                   |
| ------------------------- | ----------------------------- |
| `bun run dev`             | Dev server localhost:3000     |
| `bun run build`           | Production build              |
| `bun run lint`            | ESLint                        |
| `bun run typecheck`       | `tsc --noEmit`                |
| `bun run test`            | Vitest (unit + integrasi)     |
| `bun run test:e2e`        | Playwright                    |
| `bunx prisma generate`    | Regenerate Prisma Client      |
| `bunx prisma migrate dev` | Migrasi ke DB dev             |
| `bun run commit`          | Commitizen interactive commit |

## Project Structure

Struktur folder lengkap: `docs/ARCHITECTURE.md §4`. Ringkasan:

```
src/app        # routes (App Router): (auth), (app), api/v1
src/components # ui/ (shadcn), layout/, features/
src/server     # db.ts, auth.ts, services/, repositories/, dto/
src/lib        # validation/, utils/, cloudinary.ts
src/proxy.ts   # proteksi route (Next 16)
prisma/        # schema.prisma, seed.ts, migrations/
```

## Architecture Patterns

```

Dashboard (client) → axios/TanStack Query → /api/v1 (zod parse + guard) → server/services
→ server/repositories → Prisma 7 → PostgreSQL
Halaman publik → Server Component → server/services (Prisma langsung, 'use cache' + cacheTag)

```

Aturan batas layer (tidak boleh dilanggar):

1. Route handler `/api/v1` **tipis**: parse zod → panggil service → bungkus response envelope. Tidak ada query Prisma di route.
2. Otorisasi & aturan bisnis ada di `server/services` (`requireAlumni()` / `requireAdmin()`), bukan hanya di middleware.
3. `server/repositories` hanya Prisma; tidak tahu HTTP/session.
4. Client tidak pernah menerima model Prisma mentah — selalu DTO dari `server/dto` yang sudah diproyeksikan privacy.
5. Satu sumber validasi: schema zod di `lib/validation` dipakai form dan route.
6. Data pribadi keluar dari server hanya lewat `lib/utils/privacy-projection.ts`.

## Referensi Aturan Agent

- `docs/agents/ISSUE-TRACKER.md` — pelacakan issue & spec markdown lokal
- `docs/agents/TRIAGE-LABELS.md` — label status ticket
- `docs/agents/DOMAIN.md` — dokumentasi domain (CONTEXT.md + ADR)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
