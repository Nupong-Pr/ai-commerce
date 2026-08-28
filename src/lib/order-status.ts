/**
 * Order status lifecycle. Pure — no Prisma, no React — so the transition guard
 * is unit-tested directly and reused by the admin action and the API route.
 */
import type { OrderStatus } from "@prisma/client";

/** Allowed forward transitions. CANCELLED and COMPLETED are terminal. */
export const ORDER_STATUS_FLOW: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export const ORDER_STATUS_VALUES = Object.keys(ORDER_STATUS_FLOW) as OrderStatus[];

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_STATUS_FLOW[from]?.includes(to) ?? false;
}

/** Statuses an admin may move an order to from its current state. */
export function nextStatuses(from: OrderStatus): OrderStatus[] {
  return ORDER_STATUS_FLOW[from] ?? [];
}

/** Revenue counts everything except a cancelled order. */
export function countsAsRevenue(status: OrderStatus): boolean {
  return status !== "CANCELLED";
}

/** Moving an order to one of these returns its reserved stock to inventory. */
export function releasesStock(to: OrderStatus): boolean {
  return to === "CANCELLED";
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "รอดำเนินการ",
  PAID: "ชำระเงินแล้ว",
  SHIPPED: "จัดส่งแล้ว",
  COMPLETED: "สำเร็จ",
  CANCELLED: "ยกเลิก",
};

/** Tailwind classes for a status badge, keyed by status. */
export const ORDER_STATUS_BADGE: Record<OrderStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  PAID: "bg-blue-50 text-blue-700",
  SHIPPED: "bg-indigo-50 text-indigo-700",
  COMPLETED: "bg-green-50 text-green-700",
  CANCELLED: "bg-gray-100 text-gray-500",
};
