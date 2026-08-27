import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  toCategoryDTO,
  toProductDTO,
  type CategoryDTO,
  type ProductDTO,
} from "@/lib/dto";
import {
  buildProductOrderBy,
  buildProductPagination,
  buildProductWhere,
  pageCount,
} from "@/lib/product-query";
import type { ProductQuery } from "@/lib/validations/product";

/* -------------------------------------------------------------------------- */
/*  Auth                                                                       */
/* -------------------------------------------------------------------------- */

/** Current session, de-duped per request. */
export const getSession = cache(async () => auth());

export const getCurrentUser = cache(async () => {
  const session = await getSession();
  return session?.user ?? null;
});

/** Use in pages/actions/route handlers that require any signed-in user. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Use in admin pages/actions/route handlers. */
export async function requireRole(role: Role) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== role) redirect("/");
  return user;
}

export const requireAdmin = () => requireRole("ADMIN");

/* -------------------------------------------------------------------------- */
/*  Catalog reads (storefront)                                                 */
/* -------------------------------------------------------------------------- */

export const getCategories = cache(async (): Promise<CategoryDTO[]> => {
  const rows = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });
  return rows.map(toCategoryDTO);
});

export type ProductListResult = {
  items: ProductDTO[];
  total: number;
  page: number;
  pageCount: number;
};

export const getProducts = cache(
  async (query: ProductQuery): Promise<ProductListResult> => {
    const where = buildProductWhere(query);
    const [rows, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: buildProductOrderBy(query.sort),
        ...buildProductPagination(query.page),
        include: { category: { select: { name: true, slug: true } } },
      }),
      prisma.product.count({ where }),
    ]);
    return {
      items: rows.map(toProductDTO),
      total,
      page: query.page,
      pageCount: pageCount(total),
    };
  },
);

export const getProductById = cache(
  async (id: string): Promise<ProductDTO | null> => {
    const row = await prisma.product.findUnique({
      where: { id },
      include: { category: { select: { name: true, slug: true } } },
    });
    return row ? toProductDTO(row) : null;
  },
);

export const getRelatedProducts = cache(
  async (categoryId: string, excludeId: string, take = 4): Promise<ProductDTO[]> => {
    const rows = await prisma.product.findMany({
      where: { categoryId, isActive: true, id: { not: excludeId } },
      orderBy: { createdAt: "desc" },
      take,
      include: { category: { select: { name: true, slug: true } } },
    });
    return rows.map(toProductDTO);
  },
);

/* -------------------------------------------------------------------------- */
/*  Catalog reads (admin — includes inactive)                                  */
/* -------------------------------------------------------------------------- */

export const getAdminProducts = cache(async (): Promise<ProductDTO[]> => {
  const rows = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { category: { select: { name: true, slug: true } } },
  });
  return rows.map(toProductDTO);
});

export const getAdminProductById = getProductById;
