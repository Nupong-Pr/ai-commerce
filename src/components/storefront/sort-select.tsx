"use client";

import { useSearchParams } from "next/navigation";
import { useSetQuery } from "@/components/storefront/use-set-query";
import { productSortValues } from "@/lib/validations/product";

const LABELS: Record<(typeof productSortValues)[number], string> = {
  newest: "ใหม่ล่าสุด",
  "price-asc": "ราคา: น้อยไปมาก",
  "price-desc": "ราคา: มากไปน้อย",
};

export function SortSelect() {
  const searchParams = useSearchParams();
  const setQuery = useSetQuery();
  const current = searchParams.get("sort") ?? "newest";

  return (
    <label className="flex items-center gap-2 text-sm text-gray-600">
      เรียงตาม
      <select
        value={current}
        onChange={(e) => setQuery({ sort: e.target.value })}
        className="h-9 rounded-md border border-gray-300 bg-white px-2 text-sm text-gray-900 focus-visible:border-gray-900 focus-visible:outline-none"
      >
        {productSortValues.map((v) => (
          <option key={v} value={v}>
            {LABELS[v]}
          </option>
        ))}
      </select>
    </label>
  );
}
