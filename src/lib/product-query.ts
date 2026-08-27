import type { Prisma } from "@prisma/client";
import { PRODUCT_PAGE_SIZE, type ProductSort } from "@/lib/validations/product";

/**
 * Pure translators from a parsed storefront query to Prisma args.
 * Kept separate from the DAL so they can be unit-tested without a database.
 */

export function buildProductWhere(
  query: { q?: string; category?: string },
  opts: { includeInactive?: boolean } = {},
): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = {};

  if (!opts.includeInactive) {
    where.isActive = true;
  }

  if (query.category) {
    where.category = { slug: query.category };
  }

  if (query.q) {
    // Split on whitespace; every term must appear in name OR description.
    const terms = query.q.split(/\s+/).filter(Boolean).slice(0, 6);
    where.AND = terms.map((term) => ({
      OR: [
        { name: { contains: term, mode: "insensitive" } },
        { description: { contains: term, mode: "insensitive" } },
      ],
    }));
  }

  return where;
}

export function buildProductOrderBy(
  sort: ProductSort,
): Prisma.ProductOrderByWithRelationInput {
  switch (sort) {
    case "price-asc":
      return { price: "asc" };
    case "price-desc":
      return { price: "desc" };
    case "newest":
    default:
      return { createdAt: "desc" };
  }
}

export function buildProductPagination(page: number): { skip: number; take: number } {
  return { skip: (page - 1) * PRODUCT_PAGE_SIZE, take: PRODUCT_PAGE_SIZE };
}

export function pageCount(total: number): number {
  return Math.max(1, Math.ceil(total / PRODUCT_PAGE_SIZE));
}
