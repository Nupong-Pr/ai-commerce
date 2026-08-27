"use client";

import { useState } from "react";
import { useCart } from "@/components/storefront/cart-provider";
import { Button } from "@/components/ui/button";
import type { ProductDTO } from "@/lib/dto";

export function ProductDetailActions({ product }: { product: ProductDTO }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const soldOut = product.stock <= 0;
  const max = Math.max(1, product.stock);

  return (
    <div className="flex flex-col gap-4">
      {!soldOut ? (
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">จำนวน</span>
          <div className="flex items-center rounded-md border border-gray-300">
            <button
              type="button"
              className="h-9 w-9 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
              aria-label="ลดจำนวน"
            >
              −
            </button>
            <span className="w-10 text-center text-sm">{qty}</span>
            <button
              type="button"
              className="h-9 w-9 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              onClick={() => setQty((q) => Math.min(max, q + 1))}
              disabled={qty >= max}
              aria-label="เพิ่มจำนวน"
            >
              +
            </button>
          </div>
          <span className="text-xs text-gray-400">มีสินค้า {product.stock} ชิ้น</span>
        </div>
      ) : null}

      <Button
        type="button"
        size="lg"
        disabled={soldOut}
        className="w-full sm:w-auto"
        onClick={() =>
          add(
            {
              productId: product.id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              imageUrl: product.imageUrl,
              stock: product.stock,
            },
            qty,
          )
        }
      >
        {soldOut ? "สินค้าหมด" : "เพิ่มลงตะกร้า"}
      </Button>
    </div>
  );
}
