"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/dal";
import { productInputSchema, slugify } from "@/lib/validations/product";

export type ProductActionState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

function readForm(formData: FormData) {
  return {
    name: formData.get("name"),
    slug: (formData.get("slug") as string)?.trim() || undefined,
    description: formData.get("description"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    categoryId: formData.get("categoryId"),
    imageUrl: (formData.get("imageUrl") as string)?.trim() || undefined,
    isActive: formData.get("isActive") !== "false",
  };
}

async function uniqueSlug(base: string, ignoreId?: string): Promise<string> {
  const root = base || "product";
  let candidate = root;
  for (let i = 2; i < 60; i += 1) {
    const existing = await prisma.product.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === ignoreId) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}

export async function createProduct(
  _prev: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  await requireAdmin();

  const parsed = productInputSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const data = parsed.data;

  const category = await prisma.category.findUnique({
    where: { id: data.categoryId },
    select: { id: true },
  });
  if (!category) return { fieldErrors: { categoryId: ["ไม่พบหมวดหมู่ที่เลือก"] } };

  const slug = await uniqueSlug(data.slug ?? slugify(data.name));

  await prisma.product.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      price: new Prisma.Decimal(data.price),
      stock: data.stock,
      categoryId: data.categoryId,
      imageUrl: data.imageUrl ?? null,
      isActive: data.isActive,
    },
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function updateProduct(
  id: string,
  _prev: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  await requireAdmin();

  const parsed = productInputSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.product.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return { error: "ไม่พบสินค้า" };

  const slug = await uniqueSlug(data.slug ?? slugify(data.name), id);

  await prisma.product.update({
    where: { id },
    data: {
      name: data.name,
      slug,
      description: data.description,
      price: new Prisma.Decimal(data.price),
      stock: data.stock,
      categoryId: data.categoryId,
      imageUrl: data.imageUrl ?? null,
      isActive: data.isActive,
    },
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/products");
  revalidatePath(`/products/${id}`);
  redirect("/admin/products");
}

export async function deleteProduct(
  id: string,
  _prev: ProductActionState,
  _formData: FormData,
): Promise<ProductActionState> {
  await requireAdmin();

  try {
    await prisma.product.delete({ where: { id } });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      // Referenced by an order — hide instead of hard-deleting.
      await prisma.product.update({ where: { id }, data: { isActive: false } });
      revalidatePath("/", "layout");
      revalidatePath("/admin/products");
      return { error: "สินค้านี้มีอยู่ในคำสั่งซื้อแล้ว จึงถูกซ่อนแทนการลบ" };
    }
    throw error;
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}
