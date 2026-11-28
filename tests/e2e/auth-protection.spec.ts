import { expect, test } from "@playwright/test";

test.describe("Auth & Route Protection", () => {
  test("redirects unauthenticated user from /dashboard to /login", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByRole("heading", { name: /masuk ke akun/i })
    ).toBeVisible();
  });

  test("renders login and register navigation cleanly", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /kelola tugas perkuliahan/i })
    ).toBeVisible();

    await page.getByRole("link", { name: /daftar gratis/i }).click();
    await expect(page).toHaveURL(/\/register/);
    await expect(
      page.getByRole("heading", { name: /buat akun baru/i })
    ).toBeVisible();
  });
});
