import Link from "next/link";
import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/dal";
import { signOutAction } from "@/lib/actions/auth";

const nav = [
  { href: "/admin", label: "ภาพรวม" },
  { href: "/admin/products", label: "สินค้า" },
  { href: "/admin/categories", label: "หมวดหมู่" },
  { href: "/admin/orders", label: "คำสั่งซื้อ" },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireAdmin();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="text-base font-bold tracking-tight text-gray-900">
              AI Commerce
            </span>
            <span className="rounded bg-gray-900 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <Link href="/" className="hover:text-gray-900">
              กลับหน้าร้าน
            </Link>
            <span className="text-gray-300">|</span>
            <span className="hidden sm:inline">{user.email}</span>
            <form action={signOutAction}>
              <button type="submit" className="hover:text-gray-900">
                ออกจากระบบ
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-8 px-4 py-8 sm:px-6">
        <aside className="w-44 shrink-0">
          <nav className="flex flex-col gap-1 text-sm">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-2 text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
