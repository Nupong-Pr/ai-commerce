"use client";

import type { OrderStatus } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updateOrderStatus } from "@/lib/actions/admin-order";
import { ORDER_STATUS_LABELS, nextStatuses } from "@/lib/order-status";

export function OrderStatusSelect({
  orderId,
  status,
}: {
  orderId: string;
  status: OrderStatus;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const options = nextStatuses(status);

  if (options.length === 0) {
    return <span className="text-xs text-gray-400">สถานะสิ้นสุดแล้ว</span>;
  }

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value;
    if (!next || next === status) return;
    setError(null);
    startTransition(async () => {
      const result = await updateOrderStatus(orderId, next);
      if (result.ok) {
        router.refresh();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <select
        value=""
        onChange={onChange}
        disabled={pending}
        className="h-8 rounded-md border border-gray-300 bg-white px-2 text-xs text-gray-900 focus-visible:border-gray-900 focus-visible:outline-none disabled:opacity-50"
        aria-label="เปลี่ยนสถานะคำสั่งซื้อ"
      >
        <option value="" disabled>
          {pending ? "กำลังบันทึก..." : "เปลี่ยนสถานะ..."}
        </option>
        {options.map((s) => (
          <option key={s} value={s}>
            {ORDER_STATUS_LABELS[s]}
          </option>
        ))}
      </select>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
