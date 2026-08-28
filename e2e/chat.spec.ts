import { expect, test } from "@playwright/test";

/**
 * Runs against the mock provider (AI_PROVIDER=mock, the default). Needs a seeded
 * DB. Playwright starts the dev server per playwright.config.ts.
 */

test("assistant answers a product question with a working link", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "เปิดผู้ช่วย AI" }).click();

  const panel = page.getByText("ผู้ช่วย AI แนะนำสินค้า");
  await expect(panel).toBeVisible();

  await page.getByPlaceholder("พิมพ์คำถามเกี่ยวกับสินค้า…").fill("รองเท้าวิ่ง ราคาเท่าไหร่");
  await page.getByRole("button", { name: "ส่ง" }).click();

  // Streamed answer cites the seeded running shoe and a product link.
  await expect(page.getByText("รองเท้าวิ่งน้ำหนักเบา")).toBeVisible();
  const productLink = page.locator('a[href^="/products/"]').last();
  await expect(productLink).toBeVisible();
  await productLink.click();
  await expect(page).toHaveURL(/\/products\/[a-z0-9]+$/i);
});

test("assistant politely refuses an off-topic question", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "เปิดผู้ช่วย AI" }).click();

  await page.getByPlaceholder("พิมพ์คำถามเกี่ยวกับสินค้า…").fill("วันนี้อากาศเป็นยังไง");
  await page.getByRole("button", { name: "ส่ง" }).click();

  await expect(
    page.getByText("ช่วยตอบได้เฉพาะคำถามเกี่ยวกับสินค้า", { exact: false }),
  ).toBeVisible();
});
