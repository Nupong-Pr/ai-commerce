import { ProductCard } from "@/components/storefront/product-card";
import type { ProductDTO } from "@/lib/dto";

export function ProductGrid({ products }: { products: ProductDTO[] }) {
  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 py-20 text-center text-sm text-gray-500">
        ไม่พบสินค้าที่ตรงกับเงื่อนไข
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
