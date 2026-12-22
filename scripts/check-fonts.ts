import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors: string[] = [];
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
await page.goto("http://localhost:3000/login", { waitUntil: "networkidle" });
await page.waitForTimeout(500);

const info = await page.evaluate(() => {
  const h2 = document.querySelector("h2");
  const h1 = document.querySelector("h1");
  const body = document.body;
  const cs = (el: Element | null) => (el ? getComputedStyle(el) : null);
  return {
    h2Family: cs(h2)?.fontFamily,
    h1Family: cs(h1)?.fontFamily,
    bodyFamily: cs(body)?.fontFamily,
    h2Size: cs(h2)?.fontSize,
    loadedFonts: [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.status}`),
    varBricolage: getComputedStyle(document.documentElement).getPropertyValue("--font-bricolage"),
    varHanken: getComputedStyle(document.documentElement).getPropertyValue("--font-hanken"),
  };
});
console.log(JSON.stringify(info, null, 2));
console.log("console errors:", errors.slice(0, 5));
await browser.close();
