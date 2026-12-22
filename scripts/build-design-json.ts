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
  paper: { role: "neutral", displayName: "Kertas Krem", token: "background" },
  surface: { role: "neutral", displayName: "Panel Krem Terang", token: "card" },
  ink: { role: "neutral", displayName: "Tinta Hangat", token: "foreground" },
  "ink-soft": { role: "neutral", displayName: "Tinta Redup", token: "muted-foreground" },
  sidebar: { role: "neutral", displayName: "Panel Tinta", token: "sidebar" },
  rule: { role: "neutral", displayName: "Garis Tinta", token: "border" },
  focus: { role: "accent", displayName: "Cincin Fokus Magenta", token: "ring" },
  danger: { role: "accent", displayName: "Merah Bata", token: "destructive" },
  "plate-todo": { role: "accent", displayName: "Plate To Do", token: "status-todo" },
  "plate-progress": { role: "accent", displayName: "Plate In Progress", token: "status-progress" },
  "plate-review": { role: "accent", displayName: "Plate In Review", token: "status-review" },
  "plate-done": { role: "accent", displayName: "Plate Done", token: "status-done" },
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
        displayName: "Bricolage Grotesque",
        purpose: "Heading halaman, judul panel, marka produk.",
        fontFamily: "Bricolage Grotesque, sans-serif",
      },
      body: {
        displayName: "Hanken Grotesk",
        purpose: "Teks isi, label form, meta, tabel.",
        fontFamily: "Hanken Grotesk, sans-serif",
      },
      mono: {
        displayName: "JetBrains Mono",
        purpose: "Id task, kode, angka tabular.",
        fontFamily: "JetBrains Mono, monospace",
      },
    },
    shadows: [
      {
        name: "none-paper",
        value: "none",
        purpose:
          "Permukaan kertas datar: kedalaman datang dari garis dan bobot tinta, bukan bayangan.",
      },
      {
        name: "plate-lift",
        value: "0 1px 0 0 oklch(22% 0.012 70 / 8%)",
        purpose: "Pemisah tipis saat plate bertumpuk pada board kanban.",
      },
    ],
    motion: [
      {
        name: "ease-paper",
        value: "cubic-bezier(0.2, 0.7, 0.3, 1)",
        purpose: "Easing standar untuk transisi state dan entrance plate.",
      },
      {
        name: "plate-deal",
        value: "500ms cubic-bezier(0.2, 0.7, 0.3, 1)",
        purpose: "Momen tunggal saat empat plate status dealt berurutan di halaman auth.",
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
      html: '<button class="tm-btn-primary">Masuk</button>',
      css: ".tm-btn-primary{background:var(--primary);color:var(--primary-foreground);border-radius:999px;height:40px;padding:0 20px;font-weight:500;border:1px solid transparent;transition:background-color 150ms cubic-bezier(0.2,0.7,0.3,1)}.tm-btn-primary:hover{background:color-mix(in oklch,var(--primary),white 10%)}.tm-btn-primary:focus-visible{outline:2px solid var(--ring);outline-offset:2px}",
    },
    {
      name: "Tombol Garis",
      kind: "button",
      html: '<button class="tm-btn-outline">Batal</button>',
      css: ".tm-btn-outline{background:transparent;color:var(--foreground);border:1px solid color-mix(in oklch,var(--foreground),transparent 80%);border-radius:999px;height:40px;padding:0 20px;font-weight:500;transition:background-color 150ms cubic-bezier(0.2,0.7,0.3,1)}.tm-btn-outline:hover{background:var(--secondary)}",
    },
    {
      name: "Field Garis",
      kind: "input",
      html: '<div class="tm-field"><label>Email</label><input placeholder="nama@perusahaan.com" /></div>',
      css: ".tm-field{display:flex;flex-direction:column;gap:6px}.tm-field label{font-size:0.72rem;font-weight:500;letter-spacing:0.12em;text-transform:uppercase;color:var(--muted-foreground)}.tm-field input{height:44px;border:0;border-bottom:1px solid var(--input);background:transparent;padding:8px 0 4px;font-size:1rem;color:var(--foreground)}.tm-field input:focus-visible{border-bottom-color:var(--foreground);outline:none}.tm-field input[aria-invalid]{border-bottom-color:var(--destructive)}",
    },
    {
      name: "Plate Status",
      kind: "chip",
      html: '<div class="tm-plate">Rancang layout board</div>',
      css: ".tm-plate{background:var(--status-todo);color:var(--status-todo-ink);border-radius:12px;padding:10px 12px;font-size:0.8rem;font-weight:500;line-height:1.3}",
    },
    {
      name: "Kartu",
      kind: "card",
      html: '<div class="tm-card">Isi kartu</div>',
      css: ".tm-card{background:var(--card);color:var(--card-foreground);border:1px solid var(--border);border-radius:16px;padding:16px}",
    },
    {
      name: "Item Sidebar",
      kind: "nav",
      html: '<a class="tm-nav tm-nav-active">Dashboard</a>',
      css: ".tm-nav{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;font-size:0.9rem;color:var(--sidebar-foreground)}.tm-nav-active{background:var(--sidebar-accent);color:var(--sidebar-accent-foreground);font-weight:500}",
    },
  ],
};

await mkdir(".impeccable", { recursive: true });
await writeFile(".impeccable/design.json", `${JSON.stringify(design, null, 2)}\n`, "utf8");
console.log("design.json ditulis, komponen:", design.components.length);
