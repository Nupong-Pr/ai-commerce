import { expect, test, type Page } from "@playwright/test";

/**
 * Assumes `docker compose up -d` + `npm run db:seed` (customer@example.com /
 * admin@example.com, password "password123") and a dev server (Playwright starts
 * one per playwright.config.ts).
 */

async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("อีเมล").fill(email);
  await page.getByLabel("รหัสผ่าน").fill("password123");
  await page.getByRole("button", { name: "เข้าสู่ระบบ" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
}

test("customer completes a purchase and admin advances the status", async ({
  page,
}) => {
  await login(page, "customer@example.com");

  // Add the first in-stock product to the cart.
  await page.goto("/products");
  await page.locator('a[href^="/products/"]').first().click();
  await page.getByRole("button", { name: "เพิ่มลงตะกร้า" }).click();

  // Checkout.
  await page.goto("/checkout");
  await page.getByLabel("ชื่อผู้รับ").fill("ทดสอบ ระบบ");
  await page.getByLabel("เบอร์โทร").fill("0812345678");
  await page.getByLabel("อีเมล").fill("customer@example.com");
  await page.getByLabel("ที่อยู่จัดส่ง").fill("123 ถนนทดสอบ แขวงทดสอบ เขตทดสอบ กรุงเทพฯ 10110");
  await page.getByRole("button", { name: "ยืนยันคำสั่งซื้อ" }).click();

  await page.waitForURL(/\/checkout\/success\//);
  await expect(page.getByRole("heading", { name: "รับคำสั่งซื้อแล้ว" })).toBeVisible();

  const orderCode = (await page
    .getByText(/^คำสั่งซื้อ #/)
    .first()
    .textContent())!
    .replace("คำสั่งซื้อ #", "")
    .trim();

  // It shows up in the customer's order history.
  await page.goto("/orders");
  await expect(page.getByText(`#${orderCode}`)).toBeVisible();

  // Admin flips PENDING -> PAID.
  await login(page, "admin@example.com");
  await page.goto("/admin/orders");
  const row = page.locator("tr", { hasText: `#${orderCode}` });
  await expect(row.getByText("รอดำเนินการ")).toBeVisible();
  await row.getByLabel("เปลี่ยนสถานะคำสั่งซื้อ").selectOption({ label: "ชำระเงินแล้ว" });
  await expect(row.getByText("ชำระเงินแล้ว")).toBeVisible();
});
