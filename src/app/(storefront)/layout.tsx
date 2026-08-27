import type { ReactNode } from "react";
import { CartProvider } from "@/components/storefront/cart-provider";
import { CartDrawer } from "@/components/storefront/cart-drawer";
import { ChatWidget } from "@/components/storefront/chat-widget";
import { SiteHeader } from "@/components/storefront/site-header";

export default function StorefrontLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-gray-200">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-8 text-sm text-gray-500 sm:px-6">
            <span className="font-semibold text-gray-900">AI Commerce</span>
            <span>ร้านค้าออนไลน์พร้อมผู้ช่วย AI ตอบคำถามเรื่องสินค้า</span>
            <span className="mt-2 text-xs text-gray-400">© 2026 AI Commerce</span>
          </div>
        </footer>
      </div>
      <CartDrawer />
      <ChatWidget />
    </CartProvider>
  );
}
