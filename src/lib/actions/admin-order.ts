"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/dal";
import { canTransition, releasesStock } from "@/lib/order-status";
import { updateOrderStatusSchema } from "@/lib/validations/order";

export type OrderStatusResult = { ok: true } | { ok: false; error: string };

/** Thrown inside the transaction when another writer changed the status first. */
class StatusConflict extends Error {}

export async function updateOrderStatus(
  orderId: string,
  status: string,
): Promise<OrderStatusResult> {
  await requireAdmin();

  const parsed = updateOrderStatusSchema.safeParse({ status });
  if (!parsed.success) {
    return { ok: false, error: "สถานะไม่ถูกต้อง" };
  }
  const next = parsed.data.status;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { status: true },
  });
  if (!order) return { ok: false, error: "ไม่พบคำสั่งซื้อ" };

  if (order.status === next) return { ok: true };
  if (!canTransition(order.status, next)) {
    return { ok: false, error: `เปลี่ยนจาก ${order.status} เป็น ${next} ไม่ได้` };
  }

  try {
    await prisma.$transaction(async (tx) => {
      // Optimistic lock: the update only lands if the status is still what we
      // validated against, so two concurrent admins can't both apply a transition.
      const moved = await tx.order.updateMany({
        where: { id: orderId, status: order.status },
        data: { status: next },
      });
      if (moved.count === 0) throw new StatusConflict();

      // Cancelling returns the reserved units to inventory.
      if (releasesStock(next)) {
        const items = await tx.orderItem.findMany({
          where: { orderId },
          select: { productId: true, quantity: true },
        });
        for (const item of items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }
    });
  } catch (err) {
    if (err instanceof StatusConflict) {
      return { ok: false, error: "สถานะคำสั่งซื้อเพิ่งถูกเปลี่ยน กรุณารีเฟรชแล้วลองใหม่" };
    }
    throw err;
  }

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin");
  revalidatePath("/orders");
  if (releasesStock(next)) revalidatePath("/", "layout");
  return { ok: true };
}
