import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductById, getRelatedProducts } from "@/lib/dal";
import { formatBaht } from "@/lib/utils";
import { ProductImage } from "@/components/storefront/product-image";
import { ProductDetailActions } from "@/components/storefront/product-detail-actions";
import { ProductGrid } from "@/components/storefront/product-grid";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  return { title: product ? product.name : "ไม่พบสินค้า" };
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  const related = await getRelatedProducts(product.categoryId, product.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <nav className="mb-6 text-sm text-gray-500">
        <Link href="/products" className="hover:text-gray-900">
          สินค้าทั้งหมด
        </Link>
        {product.categoryName ? (
          <>
            <span className="mx-2">/</span>
            <Link
              href={`/products?category=${product.categorySlug}`}
              className="hover:text-gray-900"
            >
              {product.categoryName}
            </Link>
          </>
        ) : null}
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          className="aspect-square"
          sizes="(max-width: 768px) 100vw, 50vw"
          priority
        />

        <div className="flex flex-col gap-5">
          {product.categoryName ? (
            <span className="text-xs uppercase tracking-wide text-gray-400">
              {product.categoryName}
            </span>
          ) : null}
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            {product.name}
          </h1>
          <p className="text-xl text-gray-900">{formatBaht(product.price)}</p>

          {product.stock <= 0 ? (
            <span className="w-fit rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500">
              สินค้าหมด
            </span>
          ) : product.stock <= 5 ? (
            <span className="w-fit rounded-full bg-amber-50 px-3 py-1 text-xs text-amber-700">
              เหลือ {product.stock} ชิ้น
            </span>
          ) : (
            <span className="w-fit rounded-full bg-green-50 px-3 py-1 text-xs text-green-700">
              พร้อมส่ง
            </span>
          )}

          <p className="whitespace-pre-line text-sm leading-relaxed text-gray-600">
            {product.description}
          </p>

          <div className="mt-2">
            <ProductDetailActions product={product} />
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-16">
          <h2 className="mb-6 text-lg font-semibold text-gray-900">สินค้าที่คล้ายกัน</h2>
          <ProductGrid products={related} />
        </section>
      ) : null}
    </div>
  );
}
