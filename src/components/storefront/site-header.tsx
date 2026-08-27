import Link from "next/link";
import { getCurrentUser } from "@/lib/dal";
import { signOutAction } from "@/lib/actions/auth";
import { CartButton } from "@/components/storefront/cart-button";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-lg font-bold tracking-tight text-gray-900">
            AI&nbsp;Commerce
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-gray-600 sm:flex">
            <Link href="/products" className="hover:text-gray-900">
              สินค้าทั้งหมด
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {user?.role === "ADMIN" ? (
            <Link
              href="/admin"
              className="hidden rounded-md px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 sm:block"
            >
              จัดการร้าน
            </Link>
          ) : null}

          {user ? (
            <>
              <Link
                href="/orders"
                className="hidden rounded-md px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 sm:block"
              >
                คำสั่งซื้อ
              </Link>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="rounded-md px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100"
                >
                  ออกจากระบบ
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-md border border-gray-300 px-3.5 py-1.5 text-sm font-medium text-gray-900 hover:bg-gray-50"
            >
              เข้าสู่ระบบ
            </Link>
          )}

          <CartButton />
        </div>
      </div>
    </header>
  );
}
