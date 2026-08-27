"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  deleteCategory,
  updateCategory,
  type CategoryActionState,
} from "@/lib/actions/category";
import { Input } from "@/components/ui/input";
import { DeleteForm } from "@/components/admin/delete-form";
import type { CategoryDTO } from "@/lib/dto";

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50"
    >
      {pending ? "..." : "บันทึก"}
    </button>
  );
}

export function CategoryRow({ category }: { category: CategoryDTO }) {
  const [state, formAction] = useActionState(
    updateCategory.bind(null, category.id),
    {} as CategoryActionState,
  );

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 px-4 py-3 last:border-b-0">
      <form action={formAction} className="flex flex-1 flex-wrap items-center gap-3">
        <Input
          name="name"
          defaultValue={category.name}
          required
          className="w-48"
          aria-label="ชื่อหมวดหมู่"
        />
        <Input
          name="slug"
          defaultValue={category.slug}
          className="w-48"
          aria-label="slug"
        />
        <span className="text-xs text-gray-400">
          {category.productCount ?? 0} สินค้า
        </span>
        <SaveButton />
        {state.fieldErrors?.name?.map((e) => (
          <span key={e} className="text-xs text-red-600">
            {e}
          </span>
        ))}
        {state.ok ? <span className="text-xs text-green-600">บันทึกแล้ว</span> : null}
      </form>
      <DeleteForm
        action={deleteCategory.bind(null, category.id)}
        confirm={`ลบหมวด "${category.name}"?`}
      />
    </div>
  );
}
