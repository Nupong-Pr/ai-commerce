import { getCategories } from "@/lib/dal";
import { CategoryCreateForm } from "@/components/admin/category-create-form";
import { CategoryRow } from "@/components/admin/category-row";

export const metadata = { title: "หมวดหมู่" };

export default async function AdminCategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold tracking-tight text-gray-900">
        หมวดหมู่ ({categories.length})
      </h1>

      <CategoryCreateForm />

      <div className="rounded-xl border border-gray-200 bg-white">
        {categories.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-gray-500">ยังไม่มีหมวดหมู่</p>
        ) : (
          categories.map((c) => <CategoryRow key={c.id} category={c} />)
        )}
      </div>
    </div>
  );
}
