import { getCategories } from "@/lib/dal";
import { createProduct } from "@/lib/actions/product";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "เพิ่มสินค้า" };

export default async function NewProductPage() {
  const categories = await getCategories();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold tracking-tight text-gray-900">เพิ่มสินค้า</h1>
      <ProductForm
        action={createProduct}
        categories={categories}
        submitLabel="สร้างสินค้า"
      />
    </div>
  );
}
