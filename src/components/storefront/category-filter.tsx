"use client";

import { useSearchParams } from "next/navigation";
import { useSetQuery } from "@/components/storefront/use-set-query";
import { cn } from "@/lib/utils";
import type { CategoryDTO } from "@/lib/dto";

export function CategoryFilter({ categories }: { categories: CategoryDTO[] }) {
  const searchParams = useSearchParams();
  const setQuery = useSetQuery();
  const active = searchParams.get("category");

  const pill = (isActive: boolean) =>
    cn(
      "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
      isActive
        ? "border-gray-900 bg-gray-900 text-white"
        : "border-gray-300 bg-white text-gray-700 hover:border-gray-400",
    );

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        className={pill(!active)}
        onClick={() => setQuery({ category: null })}
      >
        ทั้งหมด
      </button>
      {categories.map((c) => (
        <button
          key={c.id}
          type="button"
          className={pill(active === c.slug)}
          onClick={() => setQuery({ category: c.slug })}
        >
          {c.name}
          {typeof c.productCount === "number" ? (
            <span className={cn("ml-1.5", active === c.slug ? "text-white/60" : "text-gray-400")}>
              {c.productCount}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );
}
