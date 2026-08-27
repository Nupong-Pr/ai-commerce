import type { Category, Product } from "@prisma/client";

/**
 * Prisma `Decimal` and `Date` do not serialize across the Server/Client
 * Component boundary. Every product/category that reaches a Client Component
 * goes through one of these mappers first.
 */

export type ProductDTO = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
};

export type CategoryDTO = {
  id: string;
  name: string;
  slug: string;
  productCount?: number;
};

export function toProductDTO(
  p: Product & { category?: Pick<Category, "name" | "slug"> | null },
): ProductDTO {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: Number(p.price),
    stock: p.stock,
    imageUrl: p.imageUrl,
    isActive: p.isActive,
    categoryId: p.categoryId,
    categoryName: p.category?.name,
    categorySlug: p.category?.slug,
  };
}

export function toCategoryDTO(
  c: Category & { _count?: { products: number } },
): CategoryDTO {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    productCount: c._count?.products,
  };
}
