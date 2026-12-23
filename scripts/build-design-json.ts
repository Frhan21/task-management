// Generates .impeccable/design.json (sidecar DESIGN.md) dari token di globals.css.
import { readFile, writeFile, mkdir } from "node:fs/promises";

const css = await readFile("src/app/globals.css", "utf8");

function block(marker: string) {
  const start = css.indexOf(marker);
  const open = css.indexOf("{", start);
  let depth = 0;
  let end = open;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}") {
      depth--;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  const map = new Map<string, string>();
  for (const m of css.slice(open, end).matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)) {
    map.set(m[1], m[2].trim());
  }
  return map;
}

const light = block(":root {");
const dark = block(".dark {");

type Oklch = { L: number; C: number; H: number };
const parse = (value: string): Oklch | null => {
  const m = value.match(/oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/i);
  return m ? { L: +m[1], C: +m[2], H: +m[3] } : null;
};

const LIGHTNESS_STEPS = [0.15, 0.25, 0.35, 0.45, 0.55, 0.68, 0.8, 0.92];

function ramp(token: string): string[] {
  const c = parse(light.get(token) ?? "");
  if (!c) return [];
  return LIGHTNESS_STEPS.map((L) => {
    // Chroma dipadatkan mendekati hitam/putih agar ramp tetap terbaca.
    const scale = Math.max(0.25, Math.min(1, 1 - Math.abs(L - 0.55) * 1.7));
    return `oklch(${(L * 100).toFixed(0)}% ${(c.C * scale).toFixed(3)} ${c.H})`;
  });
}

const COLOR_META: Record<string, { role: string; displayName: string; token: string }> = {
  ground: { role: "neutral", displayName: "Ground Abu Terang", token: "background" },
  surface: { role: "neutral", displayName: "Panel Putih", token: "card" },
  ink: { role: "neutral", displayName: "Teks", token: "foreground" },
  "ink-soft": { role: "neutral", displayName: "Teks Sekunder", token: "muted-foreground" },
  rule: { role: "neutral", displayName: "Garis", token: "border" },
  brand: { role: "primary", displayName: "Hijau Hutan", token: "primary" },
  "brand-tint": { role: "primary", displayName: "Tint Hijau", token: "accent" },
  hero: { role: "primary", displayName: "Sorotan Hijau", token: "hero" },
  "hero-deep": { role: "primary", displayName: "Sorotan Hijau Gelap", token: "hero-deep" },
  focus: { role: "accent", displayName: "Cincin Fokus", token: "ring" },
  danger: { role: "accent", displayName: "Merah Bahaya", token: "destructive" },
  "status-todo": { role: "accent", displayName: "Status To Do", token: "status-todo" },
  "status-progress": {
    role: "accent",
    displayName: "Status In Progress",
    token: "status-progress",
  },
  "status-review": { role: "accent", displayName: "Status In Review", token: "status-review" },
  "status-done": { role: "accent", displayName: "Status Done", token: "status-done" },
};

const colorMeta: Record<string, unknown> = {};
for (const [slug, meta] of Object.entries(COLOR_META)) {
  colorMeta[slug] = {
    role: meta.role,
    displayName: meta.displayName,
    canonical: light.get(meta.token) ?? "",
    dark: dark.get(meta.token) ?? "",
    tonalRamp: ramp(meta.token),
  };
}

const design = {
  schemaVersion: 2,
  generatedAt: new Date().toISOString(),
  title: "Design System: Task Management",
  extensions: {
    colorMeta,
    typographyMeta: {
      display: {
        displayName: "Geist",
        purpose: "Judul halaman, judul panel, angka statistik (tabular-nums).",
        fontFamily: "Geist, sans-serif",
      },
      body: {
        displayName: "Geist",
        purpose: "Teks isi, label form, meta, tabel.",
        fontFamily: "Geist, sans-serif",
      },
      mono: {
        displayName: "Geist Mono",
        purpose: "Kode, id, dan data terukur saja.",
        fontFamily: "Geist Mono, monospace",
      },
    },
    shadows: [
      {
        name: "none-panel",
        value: "none",
        purpose: "Panel datar: dipisahkan garis 1px di atas ground abu, bukan bayangan.",
      },
      {
        name: "lift-hover",
        value: "0 10px 24px -14px oklch(0.3 0.06 158 / 30%)",
        purpose: "Kartu project/task saat hover.",
      },
      {
        name: "lift-drag",
        value: "0 18px 36px -12px oklch(0.2 0.03 158 / 30%)",
        purpose: "Kartu task yang sedang di-drag.",
      },
      {
        name: "dialog",
        value: "0 24px 48px -16px oklch(0.17 0.01 158 / 25%)",
        purpose: "Dialog di atas overlay 40% tanpa blur.",
      },
    ],
    motion: [
      {
        name: "ease-out-soft",
        value: "cubic-bezier(0.2, 0.7, 0.3, 1)",
        purpose: "Easing standar transisi state dan entrance kartu.",
      },
      {
        name: "plate-deal",
        value: "500ms cubic-bezier(0.2, 0.7, 0.3, 1)",
        purpose: "Momen tunggal: lajur preview papan muncul berurutan di halaman auth.",
      },
      {
        name: "bar-grow",
        value: "500ms ease-out",
        purpose: "Tinggi pil grafik tenggat saat data berubah.",
      },
    ],
    breakpoints: [
      { name: "sm", value: "640px" },
      { name: "lg", value: "1024px" },
    ],
  },
  components: [
    {
      name: "Tombol Utama",
      kind: "button",
      html: '<button class="tm-btn-primary">Project baru</button>',
      css: ".tm-btn-primary{background:var(--primary);color:var(--primary-foreground);border-radius:999px;height:40px;padding:0 20px;font-weight:500;border:1px solid transparent;box-shadow:0 1px 2px 0 oklch(0.2 0.05 158/20%);transition:background-color 150ms}.tm-btn-primary:hover{background:color-mix(in oklch,var(--primary),transparent 12%)}.tm-btn-primary:focus-visible{outline:2px solid var(--ring);outline-offset:2px}",
    },
    {
      name: "Tombol Garis",
      kind: "button",
      html: '<button class="tm-btn-outline">Lihat project</button>',
      css: ".tm-btn-outline{background:var(--card);color:var(--foreground);border:1px solid color-mix(in oklch,var(--foreground),transparent 85%);border-radius:999px;height:40px;padding:0 20px;font-weight:500}.tm-btn-outline:hover{background:var(--secondary)}",
    },
    {
      name: "Field",
      kind: "input",
      html: '<div class="tm-field"><label>Email</label><input placeholder="nama@perusahaan.com" /></div>',
      css: ".tm-field{display:flex;flex-direction:column;gap:6px}.tm-field label{font-size:0.875rem;font-weight:500;color:var(--foreground)}.tm-field input{height:44px;border:1px solid var(--input);border-radius:20px;background:var(--card);padding:0 14px;font-size:0.875rem;color:var(--foreground)}.tm-field input:focus-visible{border-color:var(--ring);box-shadow:0 0 0 3px color-mix(in oklch,var(--ring),transparent 80%);outline:none}.tm-field input[aria-invalid]{border-color:var(--destructive)}",
    },
    {
      name: "Status Badge",
      kind: "chip",
      html: '<span class="tm-status">In Progress</span>',
      css: ".tm-status{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 8px;border-radius:999px;background:var(--status-progress);color:var(--status-progress-ink);font-size:0.75rem;font-weight:500}",
    },
    {
      name: "Panel",
      kind: "card",
      html: '<section class="tm-panel"><h2>Progress</h2></section>',
      css: ".tm-panel{background:var(--card);color:var(--card-foreground);border:1px solid var(--border);border-radius:25px;padding:20px}.tm-panel h2{font-size:1rem;font-weight:600;letter-spacing:-0.01em}",
    },
    {
      name: "Kartu Sorotan",
      kind: "card",
      html: '<div class="tm-hero"><p>Total task</p><strong>24</strong></div>',
      css: ".tm-hero{background:radial-gradient(120% 120% at 15% 0%,var(--hero) 0%,var(--hero-deep) 100%);color:var(--hero-foreground);border-radius:25px;padding:20px}.tm-hero strong{display:block;font-size:3rem;font-weight:600;letter-spacing:-0.04em;font-variant-numeric:tabular-nums}",
    },
    {
      name: "Item Sidebar",
      kind: "nav",
      html: '<a class="tm-nav tm-nav-active">Dashboard</a>',
      css: ".tm-nav{display:flex;align-items:center;gap:12px;height:44px;padding:0 12px;border-radius:20px;font-size:0.875rem;color:var(--sidebar-foreground)}.tm-nav-active{background:var(--sidebar-accent);color:var(--sidebar-accent-foreground);font-weight:600}",
    },
  ],
};

await mkdir(".impeccable", { recursive: true });
await writeFile(".impeccable/design.json", `${JSON.stringify(design, null, 2)}\n`, "utf8");
console.log("design.json ditulis, komponen:", design.components.length);
