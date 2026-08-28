"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/storefront/cart-provider";
import { ProductImage } from "@/components/storefront/product-image";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { createOrder } from "@/lib/actions/order";
import { formatBaht } from "@/lib/utils";

type FieldErrors = Record<string, string[] | undefined>;

export function CheckoutForm({
  defaultName,
  defaultEmail,
}: {
  defaultName: string;
  defaultEmail: string;
}) {
  const router = useRouter();
  const { items, subtotal, count, hydrated, clear } = useCart();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  if (!hydrated) {
    return <p className="mt-8 text-sm text-gray-400">กำลังโหลด...</p>;
  }

  if (items.length === 0) {
    return (
      <div className="mt-10 flex flex-col items-center gap-4 rounded-xl border border-dashed border-gray-200 py-16 text-center">
        <p className="text-sm text-gray-500">ยังไม่มีสินค้าในตะกร้า</p>
        <Link href="/products" className={buttonClasses({ variant: "outline", size: "sm" })}>
          เลือกซื้อสินค้า
        </Link>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    setFieldErrors({});

    const fd = new FormData(e.currentTarget);
    let result: Awaited<ReturnType<typeof createOrder>>;
    try {
      result = await createOrder({
        customerName: fd.get("customerName"),
        phone: fd.get("phone"),
        email: fd.get("email"),
        address: fd.get("address"),
        paymentMethod: fd.get("paymentMethod"),
        items: items.map((i) => ({ productId: i.productId, quantity: i.qty })),
      });
    } catch {
      setPending(false);
      setError("เกิดข้อผิดพลาด ไม่สามารถสั่งซื้อได้ กรุณาลองใหม่อีกครั้ง");
      return;
    }

    if (result.ok) {
      clear();
      router.push(`/checkout/success/${result.orderId}`);
      return;
    }

    setPending(false);
    setError(result.error);
    if (result.fieldErrors) setFieldErrors(result.fieldErrors);
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
      <div className="flex flex-col gap-5">
        <h2 className="text-sm font-semibold text-gray-900">ข้อมูลจัดส่ง</h2>

        <Field label="ชื่อผู้รับ" htmlFor="customerName" error={fieldErrors.customerName}>
          <Input id="customerName" name="customerName" defaultValue={defaultName} required />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="เบอร์โทร" htmlFor="phone" error={fieldErrors.phone}>
            <Input id="phone" name="phone" inputMode="tel" required />
          </Field>
          <Field label="อีเมล" htmlFor="email" error={fieldErrors.email}>
            <Input id="email" name="email" type="email" defaultValue={defaultEmail} required />
          </Field>
        </div>

        <Field label="ที่อยู่จัดส่ง" htmlFor="address" error={fieldErrors.address}>
          <textarea
            id="address"
            name="address"
            required
            rows={4}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus-visible:border-gray-900 focus-visible:outline-none"
          />
        </Field>

        <Field label="วิธีชำระเงิน" htmlFor="paymentMethod" error={fieldErrors.paymentMethod}>
          <select
            id="paymentMethod"
            name="paymentMethod"
            defaultValue="COD"
            className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900 focus-visible:border-gray-900 focus-visible:outline-none"
          >
            <option value="COD">เก็บเงินปลายทาง (COD)</option>
            <option value="MOCK">ชำระเงินออนไลน์ (ตัวอย่าง)</option>
          </select>
        </Field>

        {error ? (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        ) : null}
      </div>

      <aside className="h-fit rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-900">สรุปคำสั่งซื้อ</h2>
        <ul className="mt-4 flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.productId} className="flex gap-3">
              <ProductImage
                src={item.imageUrl}
                alt={item.name}
                className="h-12 w-12 shrink-0"
                sizes="48px"
              />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-xs text-gray-700">{item.name}</span>
                <span className="text-xs text-gray-400">
                  {item.qty} × {formatBaht(item.price)}
                </span>
              </div>
              <span className="shrink-0 text-xs font-medium text-gray-900">
                {formatBaht(item.price * item.qty)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4 text-sm">
          <span className="text-gray-600">ยอดรวม ({count} ชิ้น)</span>
          <span className="font-semibold text-gray-900">{formatBaht(subtotal)}</span>
        </div>
        <Button type="submit" size="lg" className="mt-4 w-full" disabled={pending}>
          {pending ? "กำลังสั่งซื้อ..." : "ยืนยันคำสั่งซื้อ"}
        </Button>
        <Link
          href="/cart"
          className="mt-2 block text-center text-xs text-gray-400 underline hover:text-gray-600"
        >
          กลับไปแก้ไขตะกร้า
        </Link>
      </aside>
    </form>
  );
}
