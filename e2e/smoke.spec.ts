import { expect, test } from "@playwright/test";

test("halaman utama dapat diakses", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading").first()).toBeVisible();
});
