// Mengukur kontras nyata dari token di globals.css (oklch -> sRGB -> WCAG).
import { readFile } from "node:fs/promises";

const css = await readFile("src/app/globals.css", "utf8");

function parseBlock(marker: string) {
  const start = css.indexOf(marker);
  if (start === -1) return new Map<string, string>();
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
  const body = css.slice(open, end);
  const map = new Map<string, string>();
  for (const match of body.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)) {
    map.set(match[1], match[2].trim());
  }
  return map;
}

function parseOklch(value: string) {
  const match = value.match(
    /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+)\s*%?)?\s*\)/i,
  );
  if (!match) return null;
  return {
    L: Number(match[1]),
    C: Number(match[2]),
    H: Number(match[3]),
    alpha: match[4] === undefined ? 1 : Number(match[4]) / 100,
  };
}

function toRgb({ L, C, H }: { L: number; C: number; H: number }) {
  const hRad = (H * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return linear.map((c) => {
    const v = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
    return Math.min(1, Math.max(0, v));
  });
}

function luminance(rgb: number[]) {
  const [r, g, b] = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg: number[], bg: number[]) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

const PAIRS: Array<[string, string, number, string]> = [
  ["foreground", "background", 4.5, "teks utama di latar"],
  ["foreground", "card", 4.5, "teks utama di panel"],
  ["muted-foreground", "background", 4.5, "teks sekunder di latar"],
  ["muted-foreground", "card", 4.5, "teks sekunder di panel"],
  ["primary-foreground", "primary", 4.5, "teks di tombol utama"],
  ["destructive", "background", 4.5, "teks error di latar"],
  ["ring", "background", 3, "focus ring vs latar"],
  ["status-todo-ink", "status-todo", 4.5, "teks plate To Do"],
  ["status-progress-ink", "status-progress", 4.5, "teks plate In Progress"],
  ["status-review-ink", "status-review", 4.5, "teks plate In Review"],
  ["status-done-ink", "status-done", 4.5, "teks plate Done"],
  ["priority-low-ink", "priority-low", 4.5, "teks badge prioritas LOW"],
  ["priority-medium-ink", "priority-medium", 4.5, "teks badge prioritas MEDIUM"],
  ["priority-high-ink", "priority-high", 4.5, "teks badge prioritas HIGH"],
  ["primary", "card", 4.5, "teks/ikon brand di panel"],
  ["accent-foreground", "accent", 4.5, "teks di latar aksen"],
  ["hero-foreground", "hero", 4.5, "teks kartu sorotan (terang)"],
  ["hero-foreground", "hero-deep", 4.5, "teks kartu sorotan (gelap)"],
  ["sidebar-foreground", "sidebar", 4.5, "teks sidebar"],
  ["sidebar-accent-foreground", "sidebar-accent", 4.5, "teks sidebar aktif"],
];

for (const [mode, marker] of [
  ["light", ":root {"],
  ["dark", ".dark {"],
] as const) {
  const tokens = parseBlock(marker);
  console.log(`\n=== ${mode.toUpperCase()} ===`);
  for (const [fgName, bgName, min, label] of PAIRS) {
    const fgRaw = tokens.get(fgName);
    const bgRaw = tokens.get(bgName);
    if (!fgRaw || !bgRaw) {
      console.log(`? ${label}: token tidak ditemukan (${fgName}/${bgName})`);
      continue;
    }
    const fg = parseOklch(fgRaw);
    const bg = parseOklch(bgRaw);
    if (!fg || !bg) {
      console.log(`? ${label}: nilai bukan oklch murni (${fgRaw} / ${bgRaw})`);
      continue;
    }
    const ratio = contrast(toRgb(fg), toRgb(bg));
    const ok = ratio >= min;
    console.log(`${ok ? "OK  " : "GAGAL"} ${ratio.toFixed(2).padStart(5)}:1 (min ${min}) ${label}`);
  }
}
