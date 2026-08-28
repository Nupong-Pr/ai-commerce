import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderById } from "@/lib/dal";
import { OrderStatusSelect } from "@/components/admin/order-status-select";
import { OrderDetail } from "@/components/order/order-detail";
import { orderCode } from "@/lib/utils";

export const metadata = { title: "รายละเอียดคำสั่งซื้อ" };

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);
  if (!order) notFound();

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/orders" className="text-sm text-gray-500 hover:text-gray-900">
        ← กลับไปที่คำสั่งซื้อ
      </Link>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-bold tracking-tight text-gray-900">
          คำสั่งซื้อ #{orderCode(order.id)}
        </h1>
        <OrderStatusSelect orderId={order.id} status={order.status} />
      </div>
      <OrderDetail order={order} />
    </div>
  );
}
