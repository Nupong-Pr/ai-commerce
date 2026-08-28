import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  toCategoryDTO,
  toOrderDTO,
  toProductDTO,
  type CategoryDTO,
  type OrderDTO,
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

/* -------------------------------------------------------------------------- */
/*  Orders                                                                     */
/* -------------------------------------------------------------------------- */

const orderInclude = {
  items: {
    include: { product: { select: { name: true, imageUrl: true, isActive: true } } },
  },
} as const;

/** Orders for the signed-in user, newest first. */
export const getMyOrders = cache(async (): Promise<OrderDTO[]> => {
  const user = await requireUser();
  const rows = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: orderInclude,
  });
  return rows.map(toOrderDTO);
});

/** A single order — visible to its owner or to any admin. Null if neither. */
export const getOrderById = cache(async (id: string): Promise<OrderDTO | null> => {
  const user = await getCurrentUser();
  if (!user) return null;
  const row = await prisma.order.findUnique({ where: { id }, include: orderInclude });
  if (!row) return null;
  if (row.userId !== user.id && user.role !== "ADMIN") return null;
  return toOrderDTO(row);
});

export const ADMIN_ORDER_PAGE_SIZE = 20;

export type AdminOrderListResult = {
  items: OrderDTO[];
  total: number;
  page: number;
  pageCount: number;
};

/** All orders (admin), newest first, paginated. `page` is clamped to range. */
export const getAdminOrders = cache(
  async (page = 1): Promise<AdminOrderListResult> => {
    await requireAdmin();

    const total = await prisma.order.count();
    const pageCount = Math.max(1, Math.ceil(total / ADMIN_ORDER_PAGE_SIZE));
    const current = Math.min(Math.max(1, Math.floor(page) || 1), pageCount);

    const rows = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: orderInclude,
      skip: (current - 1) * ADMIN_ORDER_PAGE_SIZE,
      take: ADMIN_ORDER_PAGE_SIZE,
    });

    return { items: rows.map(toOrderDTO), total, page: current, pageCount };
  },
);

export type DashboardStats = {
  orderCount: number;
  pendingCount: number;
  revenue: number;
  productCount: number;
  lowStock: { id: string; name: string; stock: number }[];
};

export const getDashboardStats = cache(async (): Promise<DashboardStats> => {
  await requireAdmin();
  const [orderCount, pendingCount, revenueAgg, productCount, lowStock] =
    await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.aggregate({
        _sum: { totalPrice: true },
        where: { status: { not: "CANCELLED" } },
      }),
      prisma.product.count(),
      prisma.product.findMany({
        where: { isActive: true, stock: { lte: 5 } },
        orderBy: { stock: "asc" },
        take: 10,
        select: { id: true, name: true, stock: true },
      }),
    ]);
  return {
    orderCount,
    pendingCount,
    revenue: Number(revenueAgg._sum.totalPrice ?? 0),
    productCount,
    lowStock,
  };
});
