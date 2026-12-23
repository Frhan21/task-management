import { expect, request, test, type APIRequestContext, type Page } from "@playwright/test";
import { decode, encode } from "@auth/core/jwt";

// Menulis ke DB develop: semua data berprefix unik per run dan dihapus di afterAll.
const PREFIX = `test_e2e_${Date.now().toString(36)}`;
const BASE = "http://localhost:3000";
const COOKIE = "authjs.session-token";
const PASSWORD = "Rahasia123";
const ADMIN = "admin@demo.dev";
const adminPassword = process.env.SEED_DEMO_PASSWORD ?? "";
const email = (name: string) => `${PREFIX}_${name}@e2e.test`;

test.describe.configure({ mode: "serial" });
test.skip(!adminPassword, "SEED_DEMO_PASSWORD belum diset di .env.local");

async function register(name: string) {
  const context = await request.newContext({ baseURL: BASE });
  const response = await context.post("/api/v1/auth/register", {
    data: {
      name: `${PREFIX} ${name}`,
      username: `${PREFIX}_${name}`,
      email: email(name),
      password: PASSWORD,
      confirmPassword: PASSWORD,
    },
  });
  expect(response.status()).toBe(201);
  await context.dispose();
}

async function login(page: Page, address: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(address);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
}

// Dengan cacheComponents, halaman dashboard tetap ada di DOM (tersembunyi) setelah
// navigasi — termasuk link ke project. Selalu tunggu halaman Project tampil dan
// pilih hanya elemen yang terlihat.
async function openProjects(page: Page) {
  await page.getByRole("link", { name: "Project", exact: true }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByRole("heading", { name: "Project", level: 1 })).toBeVisible();
}

async function openProject(page: Page, name: string) {
  await page
    .getByRole("link", { name: new RegExp(name) })
    .filter({ visible: true })
    .first()
    .click();
}

async function data<T>(api: APIRequestContext, path: string): Promise<T> {
  return ((await (await api.get(path)).json()) as { data: T }).data;
}

test.beforeAll(async () => {
  await Promise.all(["owner", "tamu"].map(register));
});

test.afterAll(async ({ browser }) => {
  const page = await browser.newPage({ baseURL: BASE });
  await login(page, ADMIN, adminPassword);
  const projects = await data<{ id: string; name: string }[]>(page.request, "/api/v1/projects");
  for (const { id, name } of projects) {
    if (name.startsWith(PREFIX)) await page.request.delete(`/api/v1/projects/${id}`);
  }
  const users = await data<{ id: string; email: string }[]>(page.request, "/api/v1/users");
  for (const user of users) {
    if (user.email.startsWith(PREFIX)) await page.request.delete(`/api/v1/users/${user.id}`);
  }
  await page.close();
});

test("Member ditolak di pengaturan, lewat halaman maupun API", async ({ page }) => {
  await login(page, email("tamu"), PASSWORD);
  await expect(page.getByRole("link", { name: "Pengaturan" })).toHaveCount(0);
  await page.goto("/settings");
  await expect(page.getByText("Tidak punya akses")).toBeVisible();
  expect((await page.request.get("/api/v1/users")).status()).toBe(403);
  expect((await page.request.get("/api/v1/projects/bukan-uuid")).status()).toBe(404);
});

test("drawer di ponsel: buka, navigasi, tanpa overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page, email("tamu"), PASSWORD);
  await page.getByRole("button", { name: "Buka menu" }).click();
  const drawer = page.getByRole("dialog", { name: "Menu" });
  await expect(drawer.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await drawer.getByRole("link", { name: "Project" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(drawer).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("project: buat, tambah anggota, anggota membuka, lalu dikeluarkan", async ({
  page,
  browser,
}) => {
  const name = `${PREFIX} Rilis`;
  await login(page, email("owner"), PASSWORD);
  await openProjects(page);
  await page.getByRole("button", { name: "Buat project" }).click();
  const form = page.getByRole("dialog");
  await form.getByLabel("Nama project").fill(name);
  await form.getByRole("button", { name: "Buat project" }).click();
  await openProject(page, name);
  await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
  const projectUrl = page.url();

  const guest = await browser.newPage({ baseURL: BASE });
  await login(guest, email("tamu"), PASSWORD);
  await guest.goto(projectUrl);
  await expect(guest.getByText("Tidak punya akses")).toBeVisible();

  const field = page.getByLabel("Email anggota");
  await field.fill(email("tidak-ada"));
  await page.getByRole("button", { name: "Tambah anggota" }).click();
  await expect(page.getByText("Email belum terdaftar.")).toBeVisible();
  await field.fill(email("tamu"));
  await page.getByRole("button", { name: "Tambah anggota" }).click();
  await expect(page.getByRole("heading", { name: "Anggota (2)" })).toBeVisible();

  await guest.reload();
  await expect(guest.getByRole("heading", { name, level: 1 })).toBeVisible();
  await expect(guest.getByRole("button", { name: "Ubah" })).toHaveCount(0);

  await page.getByRole("button", { name: `Hapus ${PREFIX} tamu dari project` }).click();
  await page.getByRole("button", { name: "Hapus anggota" }).click();
  await expect(page.getByRole("heading", { name: "Anggota (1)" })).toBeVisible();
  await guest.reload();
  await expect(guest.getByText("Tidak punya akses")).toBeVisible();
  await guest.close();
});

test("task: buat, ubah, drag, pindah dengan keyboard, filter, hapus", async ({ page }) => {
  const lane = (name: string) => page.getByRole("region", { name, exact: true });
  const card = (name: string) => page.getByRole("button", { name, exact: true });
  await login(page, email("owner"), PASSWORD);
  await openProjects(page);
  await openProject(page, `${PREFIX} Rilis`);

  for (const title of ["Tulis changelog", "Siapkan rilis"]) {
    await page.getByRole("button", { name: "Buat task" }).click();
    const form = page.getByRole("dialog");
    await form.getByLabel("Judul").fill(title);
    await form.getByRole("button", { name: "Buat task" }).click();
    await expect(lane("To Do").getByText(title)).toBeVisible();
    await expect(form).toBeHidden();
  }

  await card("Tulis changelog").click();
  const detail = page.getByRole("dialog", { name: "Detail task" });
  await detail.getByLabel("Prioritas").selectOption("HIGH");
  await detail.getByLabel("Penanggung jawab").selectOption(`${PREFIX} owner`);
  await detail.getByLabel("Tenggat").fill("2027-03-05");
  await detail.getByRole("button", { name: "Simpan" }).click();
  await expect(detail).toBeHidden();
  await expect(lane("To Do").getByText("5 Mar 2027")).toBeVisible();

  // Drag ke lajur terlarang ditolak, lalu ke lajur berikutnya diterima.
  const drag = async (title: string, target: string) => {
    const from = (await card(title).boundingBox())!;
    await page.mouse.move(from.x + 20, from.y + 10);
    await page.mouse.down();
    await page.mouse.move(from.x + 40, from.y + 20, { steps: 4 });
    const to = (await lane(target).boundingBox())!;
    await page.mouse.move(to.x + to.width / 2, to.y + 60, { steps: 12 });
  };
  await drag("Tulis changelog", "Done");
  await expect(lane("Done").getByText("Tidak bisa ke sini")).toBeVisible();
  await page.mouse.up();
  await expect(lane("To Do").getByText("Tulis changelog")).toBeVisible();
  const moved = page.waitForResponse((response) => response.url().endsWith("/status"));
  await drag("Tulis changelog", "In Progress");
  await page.mouse.up();
  await expect(lane("In Progress").getByText("Tulis changelog")).toBeVisible();
  expect((await moved).status()).toBe(200);
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // Dua langkah keyboard beruntun: menu lalu tombol, dengan fokus tetap di kartu.
  await page.getByRole("button", { name: "Pindahkan Tulis changelog", exact: true }).press("Enter");
  await page.getByRole("menuitem", { name: "Ke Done" }).press("Enter");
  await expect(lane("Done").getByText("Tulis changelog")).toBeVisible();
  await expect(card("Tulis changelog")).toBeFocused();
  // Perpindahan dikirim berurutan; tunggu yang ini tersimpan sebelum halaman dimuat ulang.
  const toReview = page.waitForResponse(
    (response) =>
      response.url().endsWith("/status") &&
      response.request().postDataJSON()?.status === "IN_REVIEW",
  );
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(lane("In Review").getByText("Tulis changelog")).toBeVisible();
  expect((await toReview).status()).toBe(200);

  await page.getByLabel("Cari task").fill("CHANGELOG");
  await expect(page).toHaveURL(/q=CHANGELOG/);
  await expect(card("Siapkan rilis")).toHaveCount(0);
  await page.reload();
  await expect(lane("In Review").getByText("Tulis changelog")).toBeVisible();
  await expect(card("Siapkan rilis")).toHaveCount(0);
  await page.getByRole("button", { name: "Reset filter" }).click();
  await expect(card("Siapkan rilis")).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await card("Siapkan rilis").click();
  await detail.getByRole("button", { name: "Hapus task" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Hapus task" }).click();
  await expect(card("Siapkan rilis")).toHaveCount(0);
  await expect(card("Tulis changelog")).toBeVisible();
});

test("lampiran: unggah, buka sesuai akses, hapus", async ({ page, browser }) => {
  await login(page, email("owner"), PASSWORD);
  await openProjects(page);
  await openProject(page, `${PREFIX} Rilis`);
  await page.getByRole("button", { name: "Tulis changelog", exact: true }).click();
  const detail = page.getByRole("dialog", { name: "Detail task" });
  const pdf = Buffer.from("%PDF-1.4\n%%EOF");
  const upload = (name: string, buffer: Buffer) =>
    detail
      .getByLabel("Pilih file lampiran")
      .setInputFiles({ name, mimeType: "application/pdf", buffer });

  await upload("palsu.pdf", Buffer.from("MZ"));
  await expect(page.getByText("palsu.pdf gagal diunggah.")).toBeVisible();
  await upload("Catatan rilis.pdf", pdf);
  const fileButton = detail.getByRole("button", { name: "Catatan rilis.pdf", exact: true });
  await expect(fileButton).toBeVisible();
  await expect(detail.getByRole("heading", { name: "Lampiran (1)" })).toBeVisible();

  await fileButton.click();
  const preview = page.getByRole("dialog", { name: "Catatan rilis.pdf" });
  const url = (await preview.getByRole("link", { name: "Buka di tab baru" }).getAttribute("href"))!;
  await preview.getByRole("button", { name: "Tutup" }).click();
  const opened = await page.request.get(url);
  expect(opened.status()).toBe(200);
  expect((await opened.body()).equals(pdf)).toBe(true);
  expect(opened.headers()).toMatchObject({
    "content-type": "application/pdf",
    "content-disposition": expect.stringMatching(/^inline; filename="Catatan rilis\.pdf"/),
    "x-content-type-options": "nosniff",
  });

  const guest = await browser.newPage({ baseURL: BASE });
  expect((await guest.request.get(url)).status()).toBe(401);
  await login(guest, email("tamu"), PASSWORD);
  expect((await guest.request.get(url)).status()).toBe(403);
  const projectId = page.url().split("/").pop()!.split("?")[0];
  await page.request.post(`/api/v1/projects/${projectId}/members`, {
    data: { email: email("tamu") },
  });
  expect((await guest.request.get(url)).status()).toBe(200);
  expect((await guest.request.delete(url)).status()).toBe(403);
  await guest.close();

  const tooBig = await page.request.post(
    `${url.replace(/attachments.*/, "tasks")}/00000000-0000-4000-8000-000000000000/attachments`,
    {
      multipart: {
        file: { name: "besar.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(3 << 20) },
      },
    },
  );
  expect(tooBig.status()).toBe(413);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await detail.getByRole("button", { name: "Hapus lampiran Catatan rilis.pdf" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Hapus lampiran" }).click();
  await expect(detail.getByRole("heading", { name: "Lampiran (0)" })).toBeVisible();
  expect((await page.request.get(url)).status()).toBe(404);

  // Gambar tampil di modal, bukan tab baru. Dibiarkan ada: afterAll menghapusnya lewat hapus project.
  await detail.getByLabel("Pilih file lampiran").setInputFiles({
    name: "titik.png",
    mimeType: "image/png",
    buffer: await page.screenshot({ clip: { x: 0, y: 0, width: 8, height: 8 } }),
  });
  await detail.getByRole("button", { name: "titik.png", exact: true }).click();
  const image = page.getByRole("dialog", { name: "titik.png" }).getByRole("img");
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(8);
  expect(page.context().pages()).toHaveLength(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("rotasi sesi lewat API sampai ke cookie browser", async ({ page, context }) => {
  await login(page, email("tamu"), PASSWORD);
  const secret = process.env.AUTH_SECRET!;
  const read = async () => {
    const cookie = (await context.cookies()).find(({ name }) => name === COOKIE)!;
    return { cookie, token: (await decode({ token: cookie.value, secret, salt: COOKIE }))! };
  };
  const before = await read();
  const expired = await encode({ token: { ...before.token, rfe: 1 }, secret, salt: COOKIE });
  await context.addCookies([{ ...before.cookie, value: expired }]);

  const statuses = await page.evaluate(() =>
    Promise.all([1, 2, 3, 4].map(() => fetch("/api/v1/me").then((response) => response.status))),
  );
  expect(statuses).toEqual([200, 200, 200, 200]);
  const after = await read();
  expect(after.token.rfg).not.toBe(before.token.rfg);
  expect(Number(after.token.rfe) * 1000).toBeGreaterThan(Date.now());
});

test("Admin menghapus user: project beralih dan sesi user berakhir", async ({ page, browser }) => {
  const victim = await browser.newPage({ baseURL: BASE });
  await login(victim, email("owner"), PASSWORD);

  await login(page, ADMIN, adminPassword);
  await page.getByRole("link", { name: "Pengaturan" }).click();
  await page.getByRole("button", { name: `Hapus ${PREFIX} owner` }).click();
  await page.getByRole("button", { name: "Hapus user" }).click();
  await expect(page.getByText(email("owner"))).toHaveCount(0);

  const projects = await data<{ name: string; owner: { username: string } }[]>(
    page.request,
    "/api/v1/projects",
  );
  expect(projects.find(({ name }) => name === `${PREFIX} Rilis`)?.owner.username).toBe("admin");

  await victim.goto("/projects");
  await expect(victim).toHaveURL(/\/login/);
  await victim.close();
});

test("logout kembali ke /login dan halaman terkunci", async ({ page }) => {
  await login(page, email("tamu"), PASSWORD);
  await page.getByRole("button", { name: "Menu profil" }).click();
  await page.getByRole("menuitem", { name: "Keluar" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/projects");
  await expect(page).toHaveURL(/\/login\?callbackUrl/);
});
