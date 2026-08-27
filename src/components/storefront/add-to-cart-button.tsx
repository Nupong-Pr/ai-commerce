"use client";

import { useCart } from "@/components/storefront/cart-provider";
import { Button } from "@/components/ui/button";
import type { ProductDTO } from "@/lib/dto";

export function AddToCartButton({
  product,
  size = "md",
  className,
  label = "เพิ่มลงตะกร้า",
}: {
  product: ProductDTO;
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}) {
  const { add } = useCart();
  const soldOut = product.stock <= 0;

  return (
    <Button
      type="button"
      size={size}
      variant={size === "sm" ? "outline" : "primary"}
      className={className}
      disabled={soldOut}
      onClick={() =>
        add({
          productId: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          imageUrl: product.imageUrl,
          stock: product.stock,
        })
      }
    >
      {soldOut ? "สินค้าหมด" : label}
    </Button>
  );
}
