import Link from "next/link";
import { getDashboardStats } from "@/lib/dal";
import { formatBaht } from "@/lib/utils";

export const metadata = { title: "ภาพรวม" };

export default async function AdminOverview() {
  const stats = await getDashboardStats();

  const tiles = [
    { label: "รายได้ (ไม่รวมที่ยกเลิก)", value: formatBaht(stats.revenue), href: "/admin/orders" },
    { label: "คำสั่งซื้อทั้งหมด", value: String(stats.orderCount), href: "/admin/orders" },
    { label: "รอดำเนินการ", value: String(stats.pendingCount), href: "/admin/orders" },
    { label: "สินค้าทั้งหมด", value: String(stats.productCount), href: "/admin/products" },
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

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3">
          <h2 className="text-sm font-semibold text-gray-900">สินค้าใกล้หมด (≤ 5)</h2>
          <Link href="/admin/products" className="text-xs text-gray-500 hover:text-gray-900">
            จัดการสินค้า
          </Link>
        </div>
        {stats.lowStock.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-gray-500">
            ไม่มีสินค้าที่ใกล้หมด
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {stats.lowStock.map((p) => (
              <li key={p.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <Link
                  href={`/admin/products/${p.id}`}
                  className="text-gray-900 hover:underline"
                >
                  {p.name}
                </Link>
                <span
                  className={
                    p.stock === 0
                      ? "font-semibold text-red-600"
                      : "font-medium text-amber-600"
                  }
                >
                  เหลือ {p.stock}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
