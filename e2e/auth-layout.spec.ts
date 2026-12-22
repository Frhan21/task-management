import { expect, test } from "@playwright/test";

test("panel tinta dan titik awal form tetap saat berganti halaman auth", async ({ page }) => {
  await page.setViewportSize({ width: 1375, height: 730 });
  await page.goto("/login");

  const heading = page.locator("main h1");
  const brandPanel = page.locator("aside");
  const board = brandPanel.getByRole("figure");
  await expect(heading).toHaveText("Masuk");
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => {
    await Promise.all(document.getAnimations().map((animation) => animation.finished));
  });

  const panelStart = await brandPanel.boundingBox();
  const boardStart = await board.boundingBox();
  const headingStart = await heading.boundingBox();
  expect(boardStart).not.toBeNull();
  expect(headingStart).not.toBeNull();

  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Daftar di sini" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/register$/);
  await expect(heading).toHaveText("Buat akun");
  await expect(heading).toBeFocused();
  await expect(page.getByRole("button", { name: "Buat akun", exact: true })).toBeInViewport({
    ratio: 1,
  });
  expect(await brandPanel.boundingBox()).toEqual(panelStart);
  expect(await board.boundingBox()).toEqual(boardStart);
  expect((await heading.boundingBox())?.y).toBeCloseTo(headingStart!.y, 0);

  await page.getByRole("button", { name: "Masuk di sini" }).click();
  await expect(heading).toHaveText("Masuk");
  expect(await board.boundingBox()).toEqual(boardStart);
});

test("registrasi satu kolom dan tombol dapat dijangkau di ponsel", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 650 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/register");

  await expect(page.locator("aside")).toBeHidden();
  const name = await page.getByLabel("Nama", { exact: true }).boundingBox();
  const username = await page.getByLabel("Username").boundingBox();
  expect(username?.x).toBe(name?.x);
  expect(username!.y).toBeGreaterThan(name!.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  const submit = page.getByRole("button", { name: "Buat akun", exact: true });
  await submit.scrollIntoViewIfNeeded();
  await expect(submit).toBeInViewport({ ratio: 1 });

  await page.getByRole("button", { name: "Masuk di sini" }).click();
  const loginHeading = page.getByRole("heading", { name: "Masuk" });
  await expect(loginHeading).toBeFocused();
  await expect(loginHeading).toBeInViewport();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test("form email tampil sebelum opsi OAuth pada viewport sempit", async ({ page }) => {
  await page.setViewportSize({ width: 520, height: 730 });

  for (const [path, action] of [
    ["/login", "Masuk"],
    ["/register", "Buat akun"],
  ]) {
    await page.goto(path);
    const submit = page.getByRole("button", { name: action, exact: true });
    const provider = page.getByRole("button", { name: "Lanjut dengan Google" });
    await expect(page.locator("aside")).toBeHidden();
    await expect(submit).toBeInViewport({ ratio: 1 });
    await expect(provider).toBeDisabled();
    const submitBox = await submit.boundingBox();
    const providerBox = await provider.boundingBox();
    expect(providerBox!.y).toBeGreaterThanOrEqual(submitBox!.y + submitBox!.height);
    const submitOrder = await submit.evaluate((button) =>
      Boolean(
        button.compareDocumentPosition(
          document.querySelector("[aria-label='Lanjut dengan Google']")!,
        ) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    );
    expect(submitOrder).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(520);
  }
});

test("form tetap utuh ketika jendela desktop dipersempit atau diperpendek", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/login");
  await expect(page.locator("aside")).toBeVisible();
  await page.getByLabel("Email").fill("contoh@example.com");

  await page.setViewportSize({ width: 1280, height: 620 });
  await expect(page.locator("aside")).toBeHidden();
  await expect(page.getByRole("button", { name: "Masuk", exact: true })).toBeInViewport({
    ratio: 1,
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1280);
  await expect(page.getByLabel("Email")).toHaveValue("contoh@example.com");

  await page.setViewportSize({ width: 320, height: 680 });
  await expect(page.locator("aside")).toBeHidden();
  await expect(page.getByLabel("Email")).toHaveValue("contoh@example.com");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
