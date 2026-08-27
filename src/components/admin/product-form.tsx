"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { ProductActionState } from "@/lib/actions/product";
import type { CategoryDTO, ProductDTO } from "@/lib/dto";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { ImageUploader } from "@/components/admin/image-uploader";

type Action = (
  state: ProductActionState,
  formData: FormData,
) => Promise<ProductActionState>;

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={pending}>
      {pending ? "กำลังบันทึก..." : label}
    </Button>
  );
}

export function ProductForm({
  action,
  categories,
  product,
  submitLabel,
}: {
  action: Action;
  categories: CategoryDTO[];
  product?: ProductDTO;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, {} as ProductActionState);
  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-5">
      <Field label="ชื่อสินค้า" htmlFor="name" error={fe.name}>
        <Input id="name" name="name" defaultValue={product?.name} required />
      </Field>

      <Field label="slug (เว้นว่างเพื่อสร้างอัตโนมัติ)" htmlFor="slug" error={fe.slug}>
        <Input id="slug" name="slug" defaultValue={product?.slug} placeholder="เช่น tee-crew-black" />
      </Field>

      <Field label="คำอธิบาย" htmlFor="description" error={fe.description}>
        <textarea
          id="description"
          name="description"
          defaultValue={product?.description}
          required
          rows={5}
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus-visible:border-gray-900 focus-visible:outline-none"
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="ราคา (บาท)" htmlFor="price" error={fe.price}>
          <Input
            id="price"
            name="price"
            type="number"
            min="0"
            step="1"
            defaultValue={product ? String(product.price) : ""}
            required
          />
        </Field>
        <Field label="สต๊อก" htmlFor="stock" error={fe.stock}>
          <Input
            id="stock"
            name="stock"
            type="number"
            min="0"
            step="1"
            defaultValue={product ? String(product.stock) : "0"}
            required
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="หมวดหมู่" htmlFor="categoryId" error={fe.categoryId}>
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={product?.categoryId ?? ""}
            required
            className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900 focus-visible:border-gray-900 focus-visible:outline-none"
          >
            <option value="" disabled>
              เลือกหมวดหมู่
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="สถานะ" htmlFor="isActive">
          <select
            id="isActive"
            name="isActive"
            defaultValue={product && !product.isActive ? "false" : "true"}
            className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900 focus-visible:border-gray-900 focus-visible:outline-none"
          >
            <option value="true">แสดงในร้าน</option>
            <option value="false">ซ่อน</option>
          </select>
        </Field>
      </div>

      <div className="space-y-1.5">
        <span className="block text-sm font-medium text-gray-700">รูปสินค้า</span>
        <ImageUploader defaultValue={product?.imageUrl ?? null} />
      </div>

      {state.error ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      ) : null}

      <div className="flex items-center gap-3">
        <SubmitButton label={submitLabel} />
        <Link href="/admin/products" className={buttonClasses({ variant: "ghost", size: "lg" })}>
          ยกเลิก
        </Link>
      </div>
    </form>
  );
}
