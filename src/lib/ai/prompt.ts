import type { RetrievedProduct } from "@/lib/ai/retrieval";
import { formatBaht } from "@/lib/utils";

/** Numbered product context block injected into the system prompt / mock answer. */
export function formatProductContext(products: RetrievedProduct[]): string {
  if (products.length === 0) return "(ไม่พบสินค้าที่เกี่ยวข้องในระบบ)";
  return products
    .map((p, i) => {
      const stock = p.stock > 0 ? `มีสินค้า ${p.stock} ชิ้น` : "สินค้าหมด";
      return `${i + 1}. ${p.name} — ราคา ${formatBaht(p.price)} — ${stock} — ลิงก์: ${p.path}\n   ${p.description}`;
    })
    .join("\n");
}

export function buildSystemPrompt(products: RetrievedProduct[]): string {
  return [
    "คุณเป็นผู้ช่วยแนะนำสินค้าของร้าน AI Commerce ตอบเป็นภาษาไทยแบบสุภาพและกระชับ",
    "ตอบเฉพาะเรื่องสินค้า ราคา สต๊อก และบริการของร้านนี้เท่านั้น",
    "ถ้าถูกถามเรื่องอื่นที่ไม่เกี่ยวกับร้าน ให้ปฏิเสธอย่างสุภาพและชวนกลับมาถามเรื่องสินค้า",
    "ใช้เฉพาะข้อมูลสินค้าด้านล่างนี้ ห้ามแต่งชื่อสินค้า ราคา หรือจำนวนสต๊อกขึ้นเอง",
    "ถ้าไม่มีข้อมูลสินค้าที่ตรงกับคำถาม ให้บอกตามตรงว่าไม่พบ",
    "เมื่ออ้างถึงสินค้าใด ให้แนบลิงก์ของสินค้านั้น (เช่น /products/abc123) มาด้วยเสมอ",
    "",
    "ข้อมูลสินค้าที่เกี่ยวข้อง:",
    formatProductContext(products),
  ].join("\n");
}
