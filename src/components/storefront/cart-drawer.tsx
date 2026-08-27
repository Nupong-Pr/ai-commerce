"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/components/storefront/cart-provider";
import { ProductImage } from "@/components/storefront/product-image";
import { buttonClasses } from "@/components/ui/button";
import { formatBaht } from "@/lib/utils";

export function CartDrawer() {
  const { isOpen, closeCart, items, subtotal, count, setQty, remove } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCart();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="ปิดตะกร้า"
        className="absolute inset-0 bg-black/30"
        onClick={closeCart}
      />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <header className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h2 className="text-base font-semibold text-gray-900">
            ตะกร้าสินค้า {count > 0 ? `(${count})` : ""}
          </h2>
          <button
            type="button"
            onClick={closeCart}
            className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
            aria-label="ปิด"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-5 text-center">
            <p className="text-sm text-gray-500">ยังไม่มีสินค้าในตะกร้า</p>
            <Link
              href="/products"
              onClick={closeCart}
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              เลือกซื้อสินค้า
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-gray-100 overflow-y-auto px-5">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-3 py-4">
                  <Link href={`/products/${item.productId}`} onClick={closeCart}>
                    <ProductImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-16 w-16 shrink-0"
                      sizes="64px"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Link
                      href={`/products/${item.productId}`}
                      onClick={closeCart}
                      className="line-clamp-2 text-sm font-medium text-gray-900"
                    >
                      {item.name}
                    </Link>
                    <span className="text-sm text-gray-600">{formatBaht(item.price)}</span>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="flex items-center rounded-md border border-gray-300">
                        <button
                          type="button"
                          className="h-7 w-7 text-gray-600 hover:bg-gray-50"
                          onClick={() => setQty(item.productId, item.qty - 1)}
                          aria-label="ลดจำนวน"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-sm">{item.qty}</span>
                        <button
                          type="button"
                          className="h-7 w-7 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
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
                    {item.qty >= item.stock ? (
                      <span className="text-xs text-amber-600">ครบจำนวนในสต๊อกแล้ว</span>
                    ) : null}
                  </div>
                  <span className="shrink-0 text-sm font-medium text-gray-900">
                    {formatBaht(item.price * item.qty)}
                  </span>
                </li>
              ))}
            </ul>

            <footer className="border-t border-gray-200 px-5 py-4">
              <div className="mb-3 flex items-center justify-between text-sm">
                <span className="text-gray-600">ยอดรวม</span>
                <span className="text-base font-semibold text-gray-900">
                  {formatBaht(subtotal)}
                </span>
              </div>
              <Link
                href="/checkout"
                onClick={closeCart}
                className={buttonClasses({ size: "lg", className: "w-full" })}
              >
                ดำเนินการสั่งซื้อ
              </Link>
              <button
                type="button"
                onClick={closeCart}
                className="mt-2 w-full text-center text-sm text-gray-500 hover:text-gray-700"
              >
                เลือกซื้อสินค้าต่อ
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
