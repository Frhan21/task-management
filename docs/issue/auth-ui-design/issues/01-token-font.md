# T-01 — Token, font, komponen dasar

Blocked by: —
Status: resolved

- [x] `globals.css`: palet krem/ink + plate status, light & dark, font terpasang
- [x] `layout.tsx`: Bricolage Grotesque / Hanken Grotesk / JetBrains Mono via next/font
- [x] `theme-provider.tsx` (next-themes, class) + `suppressHydrationWarning`
- [x] `button.tsx` pil tinta + tinggi 40px; `input.tsx` garis bawah (ledger)
- [x] `scripts/contrast.ts` mengukur kontras dari token; semua pasangan lolos

## Comments
`--font-sans` sebelumnya merujuk dirinya sendiri (`var(--font-sans)`) sehingga font tidak
pernah termuat; sekarang `--font-sans: var(--font-hanken)`.
