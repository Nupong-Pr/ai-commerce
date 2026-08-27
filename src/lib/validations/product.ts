import { z } from "zod";

export const PRODUCT_PAGE_SIZE = 12;

export const productSortValues = ["newest", "price-asc", "price-desc"] as const;
export type ProductSort = (typeof productSortValues)[number];

/** Parses/normalises the storefront list query string. Tolerant: bad values fall back. */
export const productQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((v) => (v ? v : undefined)),
  category: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((v) => (v ? v : undefined)),
  sort: z
    .enum(productSortValues)
    .catch("newest")
    .default("newest"),
  page: z.coerce
    .number()
    .int()
    .min(1)
    .catch(1)
    .default(1),
});

export type ProductQuery = z.infer<typeof productQuerySchema>;

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const productInputSchema = z.object({
  name: z.string().trim().min(1, "กรุณากรอกชื่อสินค้า").max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(slugRegex, "slug ต้องเป็น a-z, 0-9 และ - เท่านั้น")
    .max(180)
    .optional(),
  description: z.string().trim().min(1, "กรุณากรอกคำอธิบาย").max(4000),
  price: z.coerce.number().positive("ราคาต้องมากกว่า 0").max(10_000_000),
  stock: z.coerce.number().int("สต๊อกต้องเป็นจำนวนเต็ม").min(0).max(1_000_000),
  categoryId: z.string().min(1, "กรุณาเลือกหมวดหมู่"),
  imageUrl: z
    .string()
    .trim()
    .url("ลิงก์รูปภาพไม่ถูกต้อง")
    .max(2048)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  isActive: z.coerce.boolean().default(true),
});

export type ProductInput = z.infer<typeof productInputSchema>;

export const categoryInputSchema = z.object({
  name: z.string().trim().min(1, "กรุณากรอกชื่อหมวดหมู่").max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(slugRegex, "slug ต้องเป็น a-z, 0-9 และ - เท่านั้น")
    .max(90)
    .optional(),
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;

/**
 * ASCII slug from a name. Returns "" when the name has no latin/digit content
 * (e.g. a Thai-only name) — callers append a random suffix in that case.
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
