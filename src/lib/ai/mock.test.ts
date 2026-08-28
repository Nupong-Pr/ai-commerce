import { describe, expect, it } from "vitest";
import { OFF_TOPIC_REPLY, buildMockAnswer } from "./mock";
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

describe("buildMockAnswer", () => {
  it("returns the off-topic reply when nothing was retrieved", () => {
    expect(buildMockAnswer("อากาศวันนี้เป็นไง", [])).toBe(OFF_TOPIC_REPLY);
  });

  it("lists retrieved products with price and a working link", () => {
    const answer = buildMockAnswer("รองเท้าวิ่ง", [product()]);
    expect(answer).toContain("รองเท้าวิ่งน้ำหนักเบา");
    expect(answer).toContain("฿2,190");
    expect(answer).toContain("/products/abc123");
    expect(answer).toContain("พร้อมส่ง (เหลือ 15 ชิ้น)");
  });

  it("shows an out-of-stock note", () => {
    expect(buildMockAnswer("x", [product({ stock: 0 })])).toContain("สินค้าหมด");
  });

  it("caps the list at 3 products", () => {
    const many = Array.from({ length: 5 }, (_, i) =>
      product({ id: `p${i}`, name: `สินค้า ${i}`, path: `/products/p${i}` }),
    );
    const answer = buildMockAnswer("x", many);
    expect(answer).toContain("/products/p2");
    expect(answer).not.toContain("/products/p3");
  });

  it("is deterministic", () => {
    const p = [product()];
    expect(buildMockAnswer("q", p)).toBe(buildMockAnswer("q", p));
  });
});
