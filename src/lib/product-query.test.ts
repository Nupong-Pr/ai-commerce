import { describe, expect, it } from "vitest";
import {
  buildProductOrderBy,
  buildProductPagination,
  buildProductWhere,
  pageCount,
} from "./product-query";
import { PRODUCT_PAGE_SIZE, productQuerySchema, slugify } from "./validations/product";

describe("productQuerySchema", () => {
  it("applies defaults for an empty query", () => {
    const q = productQuerySchema.parse({});
    expect(q).toMatchObject({ sort: "newest", page: 1 });
    expect(q.q).toBeUndefined();
  });

  it("falls back to defaults on bad sort/page", () => {
    const q = productQuerySchema.parse({ sort: "banana", page: "-3" });
    expect(q.sort).toBe("newest");
    expect(q.page).toBe(1);
  });

  it("trims q and treats empty as undefined", () => {
    expect(productQuerySchema.parse({ q: "   " }).q).toBeUndefined();
    expect(productQuerySchema.parse({ q: "  ดำ " }).q).toBe("ดำ");
  });
});

describe("buildProductWhere", () => {
  it("filters to active products by default", () => {
    expect(buildProductWhere({})).toEqual({ isActive: true });
  });

  it("includes inactive when asked", () => {
    expect(buildProductWhere({}, { includeInactive: true })).toEqual({});
  });

  it("filters by category slug", () => {
    expect(buildProductWhere({ category: "shoes" })).toMatchObject({
      category: { slug: "shoes" },
    });
  });

  it("builds an AND of per-term name/description OR clauses", () => {
    const where = buildProductWhere({ q: "รองเท้า ขาว" });
    expect(where.AND).toHaveLength(2);
    expect(where.AND).toEqual([
      { OR: [
        { name: { contains: "รองเท้า", mode: "insensitive" } },
        { description: { contains: "รองเท้า", mode: "insensitive" } },
      ] },
      { OR: [
        { name: { contains: "ขาว", mode: "insensitive" } },
        { description: { contains: "ขาว", mode: "insensitive" } },
      ] },
    ]);
  });

  it("caps the number of search terms at 6", () => {
    const where = buildProductWhere({ q: "a b c d e f g h" });
    expect(where.AND).toHaveLength(6);
  });
});

describe("buildProductOrderBy", () => {
  it("maps sort keys to Prisma orderBy", () => {
    expect(buildProductOrderBy("price-asc")).toEqual({ price: "asc" });
    expect(buildProductOrderBy("price-desc")).toEqual({ price: "desc" });
    expect(buildProductOrderBy("newest")).toEqual({ createdAt: "desc" });
  });
});

describe("pagination", () => {
  it("computes skip/take from page number", () => {
    expect(buildProductPagination(1)).toEqual({ skip: 0, take: PRODUCT_PAGE_SIZE });
    expect(buildProductPagination(3)).toEqual({
      skip: 2 * PRODUCT_PAGE_SIZE,
      take: PRODUCT_PAGE_SIZE,
    });
  });

  it("pageCount is at least 1", () => {
    expect(pageCount(0)).toBe(1);
    expect(pageCount(PRODUCT_PAGE_SIZE + 1)).toBe(2);
  });
});

describe("slugify", () => {
  it("makes an ascii slug", () => {
    expect(slugify("Tee Crew Black")).toBe("tee-crew-black");
    expect(slugify("  Multi   Space--Name ")).toBe("multi-space-name");
  });
  it("returns empty for a non-latin name", () => {
    expect(slugify("เสื้อยืดคอกลม")).toBe("");
  });
});
