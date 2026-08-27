import Link from "next/link";
import { getCategories, getProducts } from "@/lib/dal";
import { productQuerySchema } from "@/lib/validations/product";
import { buttonClasses } from "@/components/ui/button";
import { ProductCard } from "@/components/storefront/product-card";
import { ProductImage } from "@/components/storefront/product-image";

export default async function LandingPage() {
  const [categories, featured] = await Promise.all([
    getCategories(),
    getProducts(productQuerySchema.parse({ sort: "newest" })),
  ]);
  const featuredItems = featured.items.slice(0, 4);

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24">
        <div className="flex flex-col gap-5">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-400">
            ร้านค้าออนไลน์ + ผู้ช่วย AI
          </span>
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-gray-900 md:text-[44px] md:leading-[1.15]">
            ช้อปง่ายขึ้น เมื่อมีผู้ช่วย AI ที่รู้จักสินค้าทุกชิ้นในร้าน
          </h1>
          <p className="max-w-md text-lg text-gray-600">
            ถามเรื่องสเปก ราคา และสต๊อกได้ทันที ระบบตอบจากข้อมูลสินค้าจริง
            แล้วสั่งซื้อจบครบในที่เดียว
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Link href="/products" className={buttonClasses({ size: "lg" })}>
              เริ่มช้อป
            </Link>
            <Link
              href="/products"
              className={buttonClasses({ variant: "outline", size: "lg" })}
            >
              ดูสินค้าทั้งหมด
            </Link>
          </div>
        </div>

        {/* Visual: product tiles + a static assistant card */}
        <div className="relative">
          <div className="grid grid-cols-2 grid-rows-2 gap-3">
            <div className="row-span-2">
              <ProductImage
                src={featuredItems[0]?.imageUrl ?? null}
                alt={featuredItems[0]?.name ?? ""}
                className="h-full min-h-[300px]"
              />
            </div>
            <ProductImage
              src={featuredItems[1]?.imageUrl ?? null}
              alt={featuredItems[1]?.name ?? ""}
              className="aspect-square"
            />
            <ProductImage
              src={featuredItems[2]?.imageUrl ?? null}
              alt={featuredItems[2]?.name ?? ""}
              className="aspect-square"
            />
          </div>

          <div className="absolute -bottom-8 -left-4 w-72 rounded-2xl border border-gray-200 bg-white p-4 shadow-xl sm:-left-8">
            <div className="flex items-center gap-2 pb-1">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-900 text-white">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M21 12a8 8 0 0 1-11.4 7.2L3 21l1.8-6.6A8 8 0 1 1 21 12Z" />
                </svg>
              </span>
              <span className="text-xs font-semibold text-gray-900">ผู้ช่วย AI</span>
              <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-green-500" />
              <span className="text-[11px] text-gray-400">ออนไลน์</span>
            </div>
            <p className="ml-auto w-fit max-w-[82%] rounded-xl rounded-br-sm bg-gray-900 px-3 py-2 text-[12.5px] text-white">
              มีเสื้อยืดสีดำไซส์ M ไหม
            </p>
            <p className="mt-2 max-w-[88%] rounded-xl rounded-bl-sm bg-gray-100 px-3 py-2 text-[12.5px] text-gray-700">
              มีครับ — <b>เสื้อยืดคอกลมสีดำ ฿290</b> ยังมีไซส์ M พร้อมส่ง
            </p>
          </div>
        </div>
      </section>

      {/* Value strip */}
      <div className="border-y border-gray-200 bg-gray-50">
        <div className="mx-auto grid max-w-4xl gap-4 px-4 py-6 text-sm text-gray-700 sm:grid-cols-3 sm:px-6">
          {[
            "จัดส่งทั่วไทยทุกจังหวัด",
            "เก็บเงินปลายทาง (COD)",
            "สมัครสมาชิกฟรี เก็บประวัติการสั่งซื้อ",
          ].map((text) => (
            <div key={text} className="flex items-center gap-2.5">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#171717" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M20 6 9 17l-5-5" />
              </svg>
              {text}
            </div>
          ))}
        </div>
      </div>

      {/* Categories */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            เลือกซื้อตามหมวดหมู่
          </h2>
          <Link href="/products" className="text-sm text-gray-500 hover:text-gray-900">
            ดูทุกหมวด →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/products?category=${c.slug}`}
              className="group flex flex-col gap-3"
            >
              <ProductImage
                src={null}
                alt={c.name}
                className="aspect-[4/3] transition-opacity group-hover:opacity-90"
              />
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-900">{c.name}</span>
                <span className="text-xs text-gray-400">{c.productCount ?? 0} สินค้า</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* AI assistant */}
      <div className="border-y border-gray-200 bg-gray-50">
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2">
          <div className="flex flex-col gap-5">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-400">
              ผู้ช่วย AI
            </span>
            <h2 className="text-2xl font-bold leading-snug tracking-tight text-gray-900">
              ถามเป็นภาษาพูดได้เลย ระบบตอบจากสินค้าจริง
            </h2>
            <ul className="flex flex-col gap-3.5">
              {[
                ["ถามเรื่องสเปกและไซส์", '"ผ้าเป็นอะไร" "มีไซส์ L ไหม" — ตอบได้ทันที'],
                ["เทียบสินค้าหลายรุ่น", "ขอให้สรุปข้อต่างของ 2–3 รุ่นให้ในคำตอบเดียว"],
                ["เช็คราคาและสต๊อกสด", "ข้อมูลดึงสดจากระบบ ไม่ค้างของเก่า"],
              ].map(([title, desc]) => (
                <li key={title} className="flex gap-3">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#171717" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0" aria-hidden>
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{title}</div>
                    <div className="text-sm text-gray-600">{desc}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-5">
            <p className="ml-auto max-w-[78%] rounded-2xl rounded-br-sm bg-gray-900 px-3.5 py-2.5 text-[13.5px] text-white">
              กระเป๋าใส่โน้ตบุ๊ก 15 นิ้ว งบไม่เกิน 1,500 มีไหม
            </p>
            <div className="max-w-[90%] rounded-2xl rounded-bl-sm bg-gray-100 px-3.5 py-3 text-[13.5px] text-gray-700">
              <p>มีครับ ตรงสเปกที่สุดคือรุ่นนี้ — มีช่องใส่โน้ตบุ๊ก 15 นิ้วโดยเฉพาะ</p>
              <p className="mt-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-900">
                <span className="font-semibold">กระเป๋าเป้ 20 ลิตร</span>
                <span className="text-gray-500"> · ฿1,490</span>
              </p>
              <p className="mt-2 text-[11.5px] text-gray-400">
                ตอบจากสต๊อกจริง • อัปเดตล่าสุดวันนี้
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Featured */}
      {featuredItems.length > 0 ? (
        <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-6 flex items-baseline justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900">สินค้าแนะนำ</h2>
            <Link href="/products" className="text-sm text-gray-500 hover:text-gray-900">
              ดูทั้งหมด →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {featuredItems.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}

      {/* CTA */}
      <div className="bg-gray-900 text-white">
        <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-6 px-4 py-16 sm:flex-row sm:items-center sm:px-6">
          <div className="flex flex-col gap-2">
            <div className="text-2xl font-bold tracking-tight">พร้อมเริ่มช้อปแล้วหรือยัง?</div>
            <div className="text-sm text-gray-400">
              สมัครสมาชิกฟรีใน 1 นาที เก็บประวัติคำสั่งซื้อ และถามผู้ช่วย AI ได้ไม่จำกัด
            </div>
          </div>
          <Link
            href="/register"
            className={buttonClasses({
              variant: "secondary",
              size: "lg",
              className: "shrink-0 bg-white hover:bg-gray-100",
            })}
          >
            สมัครสมาชิกฟรี
          </Link>
        </div>
      </div>
    </div>
  );
}
