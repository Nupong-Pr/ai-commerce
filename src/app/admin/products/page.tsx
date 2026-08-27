import Link from "next/link";
import Image from "next/image";
import { getAdminProducts } from "@/lib/dal";
import { deleteProduct } from "@/lib/actions/product";
import { formatBaht } from "@/lib/utils";
import { buttonClasses } from "@/components/ui/button";
import { DeleteForm } from "@/components/admin/delete-form";

export const metadata = { title: "สินค้า" };

export default async function AdminProductsPage() {
  const products = await getAdminProducts();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold tracking-tight text-gray-900">
          สินค้า ({products.length})
        </h1>
        <Link href="/admin/products/new" className={buttonClasses({ size: "sm" })}>
          เพิ่มสินค้า
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3 font-medium">สินค้า</th>
              <th className="px-4 py-3 font-medium">หมวดหมู่</th>
              <th className="px-4 py-3 font-medium">ราคา</th>
              <th className="px-4 py-3 font-medium">สต๊อก</th>
              <th className="px-4 py-3 font-medium">สถานะ</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-gray-100">
                      {p.imageUrl ? (
                        <Image src={p.imageUrl} alt="" fill sizes="40px" className="object-cover" />
                      ) : null}
                    </div>
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="font-medium text-gray-900 hover:underline"
                    >
                      {p.name}
                    </Link>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600">{p.categoryName}</td>
                <td className="px-4 py-3 text-gray-600">{formatBaht(p.price)}</td>
                <td className="px-4 py-3 text-gray-600">{p.stock}</td>
                <td className="px-4 py-3">
                  {p.isActive ? (
                    <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs text-green-700">
                      แสดง
                    </span>
                  ) : (
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                      ซ่อน
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-4">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="text-sm text-gray-600 hover:text-gray-900"
                    >
                      แก้ไข
                    </Link>
                    <DeleteForm
                      action={deleteProduct.bind(null, p.id)}
                      confirm={`ลบ "${p.name}"?`}
                    />
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-gray-500">
                  ยังไม่มีสินค้า
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
