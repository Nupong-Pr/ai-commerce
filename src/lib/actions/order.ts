"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { CheckoutError, priceOrder, type RequestedItem } from "@/lib/order-pricing";
import { createOrderSchema } from "@/lib/validations/order";

export type CreateOrderResult =
  | { ok: true; orderId: string }
  | {
      ok: false;
      error: string;
      fieldErrors?: Record<string, string[] | undefined>;
    };

/** Collapse duplicate productIds so the stock guard runs once per product. */
function mergeItems(items: RequestedItem[]): RequestedItem[] {
  const totals = new Map<string, number>();
  for (const { productId, quantity } of items) {
    totals.set(productId, (totals.get(productId) ?? 0) + quantity);
  }
  return [...totals].map(([productId, quantity]) => ({ productId, quantity }));
}

/**
 * Creates an order from a client-supplied cart. Re-reads every price and stock
 * level from the DB inside a transaction, decrements stock with a `gte` guard
 * (so two shoppers can't both claim the last unit), and snapshots prices onto
 * the order items. Callable from the checkout form and mirrored by POST /api/orders.
 */
export async function createOrder(input: unknown): Promise<CreateOrderResult> {
  const user = await requireUser();

  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "ข้อมูลไม่ถูกต้อง",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { items, ...shipping } = parsed.data;
  const requested = mergeItems(items);

  try {
    const orderId = await prisma.$transaction(async (tx) => {
      const rows = await tx.product.findMany({
        where: { id: { in: requested.map((r) => r.productId) } },
        select: { id: true, name: true, price: true, stock: true, isActive: true },
      });

      const priced = priceOrder(
        requested,
        rows.map((r) => ({ ...r, price: Number(r.price) })),
      );

      for (const line of priced.lines) {
        const res = await tx.product.updateMany({
          where: { id: line.productId, stock: { gte: line.quantity } },
          data: { stock: { decrement: line.quantity } },
        });
        if (res.count === 0) {
          throw new CheckoutError(
            "OUT_OF_STOCK",
            `"${line.name}" มีสินค้าไม่พอ`,
          );
        }
      }

      const order = await tx.order.create({
        data: {
          userId: user.id,
          status: "PENDING",
          paymentMethod: shipping.paymentMethod,
          totalPrice: new Prisma.Decimal(priced.total),
          customerName: shipping.customerName,
          phone: shipping.phone,
          email: shipping.email,
          address: shipping.address,
          items: {
            create: priced.lines.map((l) => ({
              productId: l.productId,
              price: new Prisma.Decimal(l.price),
              quantity: l.quantity,
            })),
          },
        },
        select: { id: true },
      });

      return order.id;
    });

    revalidatePath("/orders");
    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    // Stock dropped — refresh storefront listings/detail.
    revalidatePath("/", "layout");

    return { ok: true, orderId };
  } catch (err) {
    if (err instanceof CheckoutError) {
      return { ok: false, error: err.message };
    }
    throw err;
  }
}
