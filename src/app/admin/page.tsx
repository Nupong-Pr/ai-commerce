import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "ภาพรวม" };

export default async function AdminOverview() {
  const [products, hidden, categories, orders] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { isActive: false } }),
    prisma.category.count(),
    prisma.order.count(),
  ]);

  const tiles = [
    { label: "สินค้าทั้งหมด", value: products, href: "/admin/products" },
    { label: "สินค้าที่ซ่อน", value: hidden, href: "/admin/products" },
    { label: "หมวดหมู่", value: categories, href: "/admin/categories" },
    { label: "คำสั่งซื้อ", value: orders, href: "/admin/orders" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold tracking-tight text-gray-900">ภาพรวม</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <Link
            key={t.label}
            href={t.href}
            className="rounded-xl border border-gray-200 bg-white p-5 hover:border-gray-300"
          >
            <div className="text-2xl font-bold text-gray-900">{t.value}</div>
            <div className="mt-1 text-sm text-gray-500">{t.label}</div>
          </Link>
        ))}
      </div>
      <p className="text-sm text-gray-400">
        รายงานสรุปยอดขายจะเพิ่มในเฟสถัดไป
      </p>
    </div>
  );
}
