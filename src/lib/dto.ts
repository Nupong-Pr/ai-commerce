import type {
  Category,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
} from "@prisma/client";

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

export type OrderItemDTO = {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string | null;
  productActive: boolean;
};

export type OrderDTO = {
  id: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  totalPrice: number;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  itemCount: number;
  items: OrderItemDTO[];
  createdAt: string;
};

type OrderItemRow = OrderItem & {
  product?: Pick<Product, "name" | "imageUrl" | "isActive"> | null;
};

export function toOrderDTO(
  o: Order & { items: OrderItemRow[] },
): OrderDTO {
  return {
    id: o.id,
    status: o.status,
    paymentMethod: o.paymentMethod,
    totalPrice: Number(o.totalPrice),
    customerName: o.customerName,
    phone: o.phone,
    email: o.email,
    address: o.address,
    itemCount: o.items.reduce((n, i) => n + i.quantity, 0),
    items: o.items.map((i) => ({
      id: i.id,
      productId: i.productId,
      name: i.product?.name ?? "(สินค้าถูกลบแล้ว)",
      price: Number(i.price),
      quantity: i.quantity,
      imageUrl: i.product?.imageUrl ?? null,
      productActive: i.product?.isActive ?? false,
    })),
    createdAt: o.createdAt.toISOString(),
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
