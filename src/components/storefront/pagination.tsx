"use client";

import { useSetQuery } from "@/components/storefront/use-set-query";
import { cn } from "@/lib/utils";

export function Pagination({ page, pageCount }: { page: number; pageCount: number }) {
  const setQuery = useSetQuery();
  if (pageCount <= 1) return null;

  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);

  return (
    <nav className="flex items-center justify-center gap-1.5" aria-label="แบ่งหน้า">
      <button
        type="button"
        className={cn(
          "h-9 rounded-md border border-gray-300 px-3 text-sm",
          page <= 1 ? "cursor-not-allowed opacity-40" : "hover:border-gray-400",
        )}
        disabled={page <= 1}
        onClick={() => setQuery({ page: page - 1 })}
      >
        ก่อนหน้า
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          aria-current={p === page ? "page" : undefined}
          className={cn(
            "h-9 w-9 rounded-md border text-sm",
            p === page
              ? "border-gray-900 bg-gray-900 text-white"
              : "border-gray-300 hover:border-gray-400",
          )}
          onClick={() => setQuery({ page: p })}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        className={cn(
          "h-9 rounded-md border border-gray-300 px-3 text-sm",
          page >= pageCount ? "cursor-not-allowed opacity-40" : "hover:border-gray-400",
        )}
        disabled={page >= pageCount}
        onClick={() => setQuery({ page: page + 1 })}
      >
        ถัดไป
      </button>
    </nav>
  );
}
