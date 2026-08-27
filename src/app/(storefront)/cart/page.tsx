"use client";

import Link from "next/link";
import { useCart } from "@/components/storefront/cart-provider";
import { ProductImage } from "@/components/storefront/product-image";
import { buttonClasses } from "@/components/ui/button";
import { formatBaht } from "@/lib/utils";

export default function CartPage() {
  const { items, subtotal, count, hydrated, setQty, remove } = useCart();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">ตะกร้าสินค้า</h1>

      {!hydrated ? (
        <p className="mt-8 text-sm text-gray-400">กำลังโหลด...</p>
      ) : items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-4 rounded-xl border border-dashed border-gray-200 py-16 text-center">
          <p className="text-sm text-gray-500">ยังไม่มีสินค้าในตะกร้า</p>
          <Link
            href="/products"
            className={buttonClasses({ variant: "outline", size: "sm" })}
          >
            เลือกซื้อสินค้า
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
          <ul className="divide-y divide-gray-100">
            {items.map((item) => (
              <li key={item.productId} className="flex gap-4 py-5">
                <Link href={`/products/${item.productId}`}>
                  <ProductImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-24 w-24 shrink-0"
                    sizes="96px"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <Link
                    href={`/products/${item.productId}`}
                    className="text-sm font-medium text-gray-900"
                  >
                    {item.name}
                  </Link>
                  <span className="text-sm text-gray-600">{formatBaht(item.price)}</span>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex items-center rounded-md border border-gray-300">
                      <button
                        type="button"
                        className="h-8 w-8 text-gray-600 hover:bg-gray-50"
                        onClick={() => setQty(item.productId, item.qty - 1)}
                        aria-label="ลดจำนวน"
                      >
                        −
                      </button>
                      <span className="w-9 text-center text-sm">{item.qty}</span>
                      <button
                        type="button"
                        className="h-8 w-8 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                        onClick={() => setQty(item.productId, item.qty + 1)}
                        disabled={item.qty >= item.stock}
                        aria-label="เพิ่มจำนวน"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="text-xs text-gray-400 underline hover:text-gray-600"
                      onClick={() => remove(item.productId)}
                    >
                      ลบ
                    </button>
                  </div>
                </div>
                <span className="shrink-0 text-sm font-medium text-gray-900">
                  {formatBaht(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>

          <aside className="h-fit rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold text-gray-900">สรุปคำสั่งซื้อ</h2>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-gray-600">ยอดรวม ({count} ชิ้น)</span>
              <span className="font-semibold text-gray-900">{formatBaht(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-gray-400">ค่าจัดส่งคำนวณในขั้นตอนถัดไป</p>
            <Link
              href="/checkout"
              className={buttonClasses({ size: "lg", className: "mt-4 w-full" })}
            >
              ดำเนินการสั่งซื้อ
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
