import Link from "next/link";
import { ProductImage } from "@/components/storefront/product-image";
import { AddToCartButton } from "@/components/storefront/add-to-cart-button";
import { formatBaht } from "@/lib/utils";
import type { ProductDTO } from "@/lib/dto";

export function ProductCard({ product }: { product: ProductDTO }) {
  return (
    <div className="flex flex-col gap-3">
      <Link href={`/products/${product.id}`} className="group flex flex-col gap-3">
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          className="aspect-square transition-opacity group-hover:opacity-90"
        />
        <div className="flex flex-col gap-1">
          {product.categoryName ? (
            <span className="text-[11px] uppercase tracking-wide text-gray-400">
              {product.categoryName}
            </span>
          ) : null}
          <span className="line-clamp-2 text-sm font-medium text-gray-900 no-underline">
            {product.name}
          </span>
          <span className="text-sm text-gray-600">{formatBaht(product.price)}</span>
        </div>
      </Link>
      {product.stock <= 0 ? (
        <span className="text-xs text-gray-400">สินค้าหมด</span>
      ) : product.stock <= 5 ? (
        <span className="text-xs text-amber-600">เหลือ {product.stock} ชิ้น</span>
      ) : null}
      <AddToCartButton product={product} size="sm" />
    </div>
  );
}
