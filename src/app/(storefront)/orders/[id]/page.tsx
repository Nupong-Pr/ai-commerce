import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderById } from "@/lib/dal";
import { OrderDetail } from "@/components/order/order-detail";

export const metadata = { title: "รายละเอียดคำสั่งซื้อ" };

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link href="/orders" className="text-sm text-gray-500 hover:text-gray-900">
        ← กลับไปที่คำสั่งซื้อของฉัน
      </Link>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900">
        รายละเอียดคำสั่งซื้อ
      </h1>
      <div className="mt-8">
        <OrderDetail order={order} />
      </div>
    </div>
  );
}
