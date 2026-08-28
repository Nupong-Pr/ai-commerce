import { expect, test, type Page } from "@playwright/test";

/**
 * Assumes `docker compose up -d` + `npm run db:seed` (customer@example.com /
 * admin@example.com, password "password123") and a dev server (Playwright starts
 * one per playwright.config.ts).
 */

async function login(page: Page, email: string) {
  // Drop any existing session so re-logging in as a different user works.
  await page.context().clearCookies();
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

  // Open a known in-stock product and add it to the cart.
  await page.goto(`/products?q=${encodeURIComponent("รองเท้าวิ่ง")}`);
  await page.getByRole("link", { name: /รองเท้าวิ่ง/ }).first().click();
  await page.waitForURL(/\/products\/[a-z0-9]+$/i);
  // The detail page's main add button comes before the "related products" list.
  await page.getByRole("button", { name: "เพิ่มลงตะกร้า" }).first().click();
  await expect(page.getByRole("button", { name: /ตะกร้าสินค้า \(\d+/ })).toBeVisible();
  // Wait for the cart to be persisted before we navigate away.
  await page.waitForFunction(() => {
    try {
      return JSON.parse(localStorage.getItem("ai-commerce-cart-v1") ?? "{}").items?.length > 0;
    } catch {
      return false;
    }
  });

  // Checkout.
  await page.goto("/checkout");
  await expect(page.getByRole("heading", { name: "ชำระเงิน" })).toBeVisible();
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
