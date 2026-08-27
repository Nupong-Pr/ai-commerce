"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/dal";
import { categoryInputSchema, slugify } from "@/lib/validations/product";

export type CategoryActionState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  ok?: boolean;
};

async function uniqueSlug(base: string, ignoreId?: string): Promise<string> {
  const root = base || "category";
  let candidate = root;
  for (let i = 2; i < 60; i += 1) {
    const existing = await prisma.category.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === ignoreId) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}

export async function createCategory(
  _prev: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  await requireAdmin();

  const parsed = categoryInputSchema.safeParse({
    name: formData.get("name"),
    slug: (formData.get("slug") as string)?.trim() || undefined,
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  try {
    await prisma.category.create({
      data: {
        name: parsed.data.name,
        slug: await uniqueSlug(parsed.data.slug ?? slugify(parsed.data.name)),
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { fieldErrors: { name: ["มีหมวดหมู่ชื่อนี้อยู่แล้ว"] } };
    }
    throw error;
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/categories");
  return { ok: true };
}

export async function updateCategory(
  id: string,
  _prev: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  await requireAdmin();

  const parsed = categoryInputSchema.safeParse({
    name: formData.get("name"),
    slug: (formData.get("slug") as string)?.trim() || undefined,
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  try {
    await prisma.category.update({
      where: { id },
      data: {
        name: parsed.data.name,
        slug: await uniqueSlug(parsed.data.slug ?? slugify(parsed.data.name), id),
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { fieldErrors: { name: ["มีหมวดหมู่ชื่อนี้อยู่แล้ว"] } };
    }
    throw error;
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/categories");
  return { ok: true };
}

export async function deleteCategory(
  id: string,
  _prev: CategoryActionState,
  _formData: FormData,
): Promise<CategoryActionState> {
  await requireAdmin();

  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) {
    return { error: `ลบไม่ได้ — มีสินค้า ${count} รายการอยู่ในหมวดนี้` };
  }

  await prisma.category.delete({ where: { id } });
  revalidatePath("/", "layout");
  revalidatePath("/admin/categories");
  return { ok: true };
}
