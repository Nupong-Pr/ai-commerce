import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderById } from "@/lib/dal";
import { OrderDetail } from "@/components/order/order-detail";
import { buttonClasses } from "@/components/ui/button";

export const metadata = { title: "สั่งซื้อสำเร็จ" };

export default async function CheckoutSuccessPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const order = await getOrderById(orderId);
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-2xl text-green-700">
          ✓
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          รับคำสั่งซื้อแล้ว
        </h1>
        <p className="text-sm text-gray-500">
          ขอบคุณสำหรับการสั่งซื้อ เราจะติดต่อกลับเพื่อยืนยันการจัดส่ง
        </p>
      </div>

      <div className="mt-10">
        <OrderDetail order={order} />
      </div>

      <div className="mt-8 flex justify-center gap-3">
        <Link href="/orders" className={buttonClasses({ variant: "outline", size: "sm" })}>
          ดูคำสั่งซื้อของฉัน
        </Link>
        <Link href="/products" className={buttonClasses({ size: "sm" })}>
          เลือกซื้อสินค้าต่อ
        </Link>
      </div>
    </div>
  );
}
