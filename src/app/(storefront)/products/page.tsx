import { Suspense } from "react";
import { getCategories, getProducts } from "@/lib/dal";
import { productQuerySchema } from "@/lib/validations/product";
import { SearchBar } from "@/components/storefront/search-bar";
import { SortSelect } from "@/components/storefront/sort-select";
import { CategoryFilter } from "@/components/storefront/category-filter";
import { ProductGrid } from "@/components/storefront/product-grid";
import { Pagination } from "@/components/storefront/pagination";

export const metadata = { title: "สินค้าทั้งหมด" };

export default async function ProductListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const parsed = productQuerySchema.safeParse(raw);
  const query = parsed.success
    ? parsed.data
    : productQuerySchema.parse({});

  const [{ items, total, page, pageCount }, categories] = await Promise.all([
    getProducts(query),
    getCategories(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">สินค้าทั้งหมด</h1>
        <p className="text-sm text-gray-500">
          เลือกดูสินค้า ค้นหา หรือถามผู้ช่วย AI เรื่องสเปกและสต๊อกได้ทันที
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* useSearchParams consumers need a Suspense boundary */}
          <Suspense fallback={<div className="h-10 w-full max-w-md" />}>
            <SearchBar />
          </Suspense>
          <Suspense fallback={null}>
            <SortSelect />
          </Suspense>
        </div>
        <Suspense fallback={null}>
          <CategoryFilter categories={categories} />
        </Suspense>
      </div>

      <p className="mt-6 text-sm text-gray-500">พบ {total} รายการ</p>

      <div className="mt-4">
        <ProductGrid products={items} />
      </div>

      <div className="mt-10">
        <Suspense fallback={null}>
          <Pagination page={page} pageCount={pageCount} />
        </Suspense>
      </div>
    </div>
  );
}
