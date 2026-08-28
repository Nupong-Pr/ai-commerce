import Link from "next/link";
import { ProductImage } from "@/components/storefront/product-image";
import { OrderStatusBadge } from "@/components/order/order-status-badge";
import type { OrderDTO } from "@/lib/dto";
import { formatBaht, formatThaiDateTime, orderCode } from "@/lib/utils";

const PAYMENT_LABELS: Record<string, string> = {
  COD: "เก็บเงินปลายทาง",
  MOCK: "ชำระเงินออนไลน์ (ตัวอย่าง)",
};

export function OrderDetail({ order }: { order: OrderDTO }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-gray-900">
            คำสั่งซื้อ #{orderCode(order.id)}
          </h2>
          <OrderStatusBadge status={order.status} />
        </div>

        <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200">
          {order.items.map((item) => (
            <li key={item.id} className="flex gap-4 p-4">
              <ProductImage
                src={item.imageUrl}
                alt={item.name}
                className="h-16 w-16 shrink-0"
                sizes="64px"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                {item.productActive ? (
                  <Link
                    href={`/products/${item.productId}`}
                    className="text-sm font-medium text-gray-900 hover:underline"
                  >
                    {item.name}
                  </Link>
                ) : (
                  <span className="text-sm font-medium text-gray-900">{item.name}</span>
                )}
                <span className="text-xs text-gray-400">
                  {item.quantity} × {formatBaht(item.price)}
                </span>
              </div>
              <span className="shrink-0 text-sm font-medium text-gray-900">
                {formatBaht(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <aside className="flex h-fit flex-col gap-4 rounded-xl border border-gray-200 p-5 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-gray-600">ยอดรวม ({order.itemCount} ชิ้น)</span>
          <span className="font-semibold text-gray-900">{formatBaht(order.totalPrice)}</span>
        </div>
        <div className="border-t border-gray-100 pt-4">
          <dl className="flex flex-col gap-1.5 text-xs text-gray-500">
            <div className="flex justify-between gap-4">
              <dt>วันที่สั่ง</dt>
              <dd className="text-right text-gray-700">{formatThaiDateTime(order.createdAt)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>ชำระเงิน</dt>
              <dd className="text-right text-gray-700">
                {PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}
              </dd>
            </div>
          </dl>
        </div>
        <div className="border-t border-gray-100 pt-4">
          <p className="text-xs font-medium text-gray-700">จัดส่งถึง</p>
          <p className="mt-1 text-xs text-gray-600">{order.customerName}</p>
          <p className="text-xs text-gray-600">{order.phone}</p>
          <p className="text-xs text-gray-600">{order.email}</p>
          <p className="mt-1 whitespace-pre-line text-xs text-gray-600">{order.address}</p>
        </div>
      </aside>
    </div>
  );
}
