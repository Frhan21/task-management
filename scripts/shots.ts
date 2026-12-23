// Screenshot util (dev-only): login/register 1440 & 390, dark, state error, frame transisi.
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = ".impeccable/review";

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

const shots = [
  { name: "login-desktop", path: "/login", width: 1440, height: 900 },
  { name: "login-mobile", path: "/login", width: 390, height: 844 },
  { name: "register-desktop", path: "/register", width: 1440, height: 900 },
  { name: "register-mobile", path: "/register", width: 390, height: 844 },
];

for (const shot of shots) {
  const page = await browser.newPage({ viewport: { width: shot.width, height: shot.height } });
  await page.goto(`${BASE}${shot.path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/${shot.name}.png` });
  await page.close();
  console.log("shot:", shot.name);
}

// State: validasi gagal.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${BASE}/register`, { waitUntil: "networkidle" });
  await page.getByLabel("Email").fill("bukan-email");
  await page.getByRole("button", { name: "Buat akun" }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/register-error.png` });
  await page.close();
  console.log("shot: register-error");
}

// Transisi mid-slide: login -> register, tangkap saat panel lama keluar.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Daftar di sini" }).click();
  await page.waitForTimeout(180);
  await page.screenshot({ path: `${OUT}/switch-mid.png` });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/switch-done.png` });
  await page.close();
  console.log("shot: switch-mid, switch-done");
}

// Dark mode.
{
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    colorScheme: "dark",
  });
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    localStorage.setItem("theme", "dark");
    document.documentElement.classList.add("dark");
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/login-dark.png` });
  await page.close();
  console.log("shot: login-dark");
}

await browser.close();
