import Link from "next/link";
import { getMyOrders } from "@/lib/dal";
import { OrderStatusBadge } from "@/components/order/order-status-badge";
import { buttonClasses } from "@/components/ui/button";
import { formatBaht, formatThaiDate, orderCode } from "@/lib/utils";

export const metadata = { title: "คำสั่งซื้อของฉัน" };

export default async function OrdersPage() {
  const orders = await getMyOrders();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">คำสั่งซื้อของฉัน</h1>

      {orders.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-4 rounded-xl border border-dashed border-gray-200 py-16 text-center">
          <p className="text-sm text-gray-500">ยังไม่มีคำสั่งซื้อ</p>
          <Link href="/products" className={buttonClasses({ variant: "outline", size: "sm" })}>
            เลือกซื้อสินค้า
          </Link>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/orders/${order.id}`}
                className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 p-4 hover:border-gray-300"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-sm font-medium text-gray-900">
                    #{orderCode(order.id)}
                  </span>
                  <span className="text-xs text-gray-400">
                    {formatThaiDate(order.createdAt)} · {order.itemCount} ชิ้น
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <OrderStatusBadge status={order.status} />
                  <span className="text-sm font-semibold text-gray-900">
                    {formatBaht(order.totalPrice)}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
