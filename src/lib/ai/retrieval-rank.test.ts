import { describe, expect, it } from "vitest";
import { rankProducts, tokenizeQuery } from "./retrieval-rank";

describe("tokenizeQuery", () => {
  it("lowercases, drops punctuation and short tokens", () => {
    expect(tokenizeQuery("รองเท้า วิ่ง!!")).toEqual(["รองเท้า", "วิ่ง"]);
  });

  it("removes filler stopwords", () => {
    expect(tokenizeQuery("กระเป๋าเป้ ราคา เท่าไหร่")).toEqual(["กระเป๋าเป้"]);
  });

  it("dedupes and caps at 6 terms", () => {
    expect(tokenizeQuery("aa aa bb cc dd ee ff gg hh")).toEqual([
      "aa", "bb", "cc", "dd", "ee", "ff",
    ]);
  });

  it("returns nothing for a query with no usable terms", () => {
    expect(tokenizeQuery("ราคา เท่าไหร่ ครับ")).toEqual([]);
  });
});

describe("rankProducts", () => {
  const products = [
    { name: "รองเท้าวิ่งน้ำหนักเบา", description: "รองเท้าวิ่งพื้นโฟมนุ่ม", stock: 15 },
    { name: "รองเท้าผ้าใบสีขาว", description: "รองเท้าผ้าใบหนังสังเคราะห์", stock: 22 },
    { name: "กระเป๋าเป้ 20 ลิตร", description: "กระเป๋าเป้ผ้ากันน้ำ", stock: 17 },
  ];

  it("ranks products that hit more terms first", () => {
    const out = rankProducts(products, ["รองเท้า", "วิ่ง"], 5);
    expect(out[0].name).toBe("รองเท้าวิ่งน้ำหนักเบา");
  });

  it("drops products that match no term", () => {
    const out = rankProducts(products, ["รองเท้า"], 5);
    expect(out.map((p) => p.name)).not.toContain("กระเป๋าเป้ 20 ลิตร");
  });

  it("breaks ties by stock, descending", () => {
    const out = rankProducts(products, ["รองเท้า"], 5);
    expect(out.map((p) => p.name)).toEqual([
      "รองเท้าผ้าใบสีขาว",
      "รองเท้าวิ่งน้ำหนักเบา",
    ]);
  });

  it("with no terms just takes the first N", () => {
    expect(rankProducts(products, [], 2)).toHaveLength(2);
  });

  it("respects the limit", () => {
    expect(rankProducts(products, ["รองเท้า", "กระเป๋า"], 1)).toHaveLength(1);
  });
});
