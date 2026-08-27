import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAdminProductById, getCategories } from "@/lib/dal";
import { updateProduct } from "@/lib/actions/product";
import { ProductForm } from "@/components/admin/product-form";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getAdminProductById(id);
  return { title: product ? `แก้ไข: ${product.name}` : "ไม่พบสินค้า" };
}

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getAdminProductById(id),
    getCategories(),
  ]);
  if (!product) notFound();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold tracking-tight text-gray-900">แก้ไขสินค้า</h1>
      <ProductForm
        action={updateProduct.bind(null, product.id)}
        categories={categories}
        product={product}
        submitLabel="บันทึกการแก้ไข"
      />
    </div>
  );
}
