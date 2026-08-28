import Link from "next/link";
import { getAdminOrders } from "@/lib/dal";
import { OrderStatusSelect } from "@/components/admin/order-status-select";
import { OrderStatusBadge } from "@/components/order/order-status-badge";
import { Pagination } from "@/components/storefront/pagination";
import { formatBaht, formatThaiDateTime, orderCode } from "@/lib/utils";

export const metadata = { title: "คำสั่งซื้อ" };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const requested = Number.parseInt(page ?? "1", 10);
  const { items, total, page: current, pageCount } = await getAdminOrders(
    Number.isNaN(requested) ? 1 : requested,
  );

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold tracking-tight text-gray-900">
        คำสั่งซื้อ ({total})
      </h1>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3 font-medium">คำสั่งซื้อ</th>
              <th className="px-4 py-3 font-medium">ลูกค้า</th>
              <th className="px-4 py-3 font-medium">วันที่</th>
              <th className="px-4 py-3 font-medium">ยอด</th>
              <th className="px-4 py-3 font-medium">สถานะ</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((order) => (
              <tr key={order.id}>
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="font-medium text-gray-900 hover:underline"
                  >
                    #{orderCode(order.id)}
                  </Link>
                  <div className="text-xs text-gray-400">{order.itemCount} ชิ้น</div>
                </td>
                <td className="px-4 py-3 text-gray-600">
                  <div>{order.customerName}</div>
                  <div className="text-xs text-gray-400">{order.phone}</div>
                </td>
                <td className="px-4 py-3 text-gray-600">{formatThaiDateTime(order.createdAt)}</td>
                <td className="px-4 py-3 text-gray-600">{formatBaht(order.totalPrice)}</td>
                <td className="px-4 py-3">
                  <OrderStatusBadge status={order.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">
                    <OrderStatusSelect orderId={order.id} status={order.status} />
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-gray-500">
                  ยังไม่มีคำสั่งซื้อ
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <Pagination page={current} pageCount={pageCount} />
    </div>
  );
}
