import { describe, expect, it } from "vitest";
import { buildSystemPrompt, formatProductContext } from "./prompt";
import type { RetrievedProduct } from "./retrieval";

const product = (over: Partial<RetrievedProduct> = {}): RetrievedProduct => ({
  id: "abc123",
  name: "รองเท้าวิ่งน้ำหนักเบา",
  price: 2190,
  stock: 15,
  description: "รองเท้าวิ่งพื้นโฟมนุ่ม",
  path: "/products/abc123",
  ...over,
});

describe("formatProductContext", () => {
  it("notes when nothing was retrieved", () => {
    expect(formatProductContext([])).toBe("(ไม่พบสินค้าที่เกี่ยวข้องในระบบ)");
  });

  it("numbers each product with price, stock and link", () => {
    const out = formatProductContext([product()]);
    expect(out).toContain("1. รองเท้าวิ่งน้ำหนักเบา");
    expect(out).toContain("฿2,190");
    expect(out).toContain("มีสินค้า 15 ชิ้น");
    expect(out).toContain("/products/abc123");
  });

  it("marks out-of-stock products", () => {
    expect(formatProductContext([product({ stock: 0 })])).toContain("สินค้าหมด");
  });
});

describe("buildSystemPrompt", () => {
  it("carries the store-only scope guard and link instruction", () => {
    const prompt = buildSystemPrompt([product()]);
    expect(prompt).toContain("ตอบเฉพาะเรื่องสินค้า");
    expect(prompt).toContain("ปฏิเสธอย่างสุภาพ");
    expect(prompt).toContain("ห้ามแต่งชื่อสินค้า");
    expect(prompt).toContain("ให้แนบลิงก์");
  });

  it("embeds the retrieved product context", () => {
    expect(buildSystemPrompt([product()])).toContain("รองเท้าวิ่งน้ำหนักเบา");
  });

  it("still produces a scoped prompt when nothing was retrieved", () => {
    const prompt = buildSystemPrompt([]);
    expect(prompt).toContain("(ไม่พบสินค้าที่เกี่ยวข้องในระบบ)");
    expect(prompt).toContain("ตอบเฉพาะเรื่องสินค้า");
  });
});
