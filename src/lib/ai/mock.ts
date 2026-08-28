import type { RetrievedProduct } from "@/lib/ai/retrieval";
import { formatBaht } from "@/lib/utils";

export const OFF_TOPIC_REPLY =
  "ขออภัยค่ะ ฉันช่วยตอบได้เฉพาะคำถามเกี่ยวกับสินค้าในร้าน AI Commerce เท่านั้น ลองถามด้วยชื่อสินค้าหรือหมวดหมู่ เช่น \"รองเท้าวิ่ง\" หรือ \"กระเป๋าเป้\" ได้เลยค่ะ";

/**
 * Deterministic stand-in for the LLM. Given the same question + retrieved
 * products it always returns the same text, so `AI_PROVIDER=mock` makes the
 * whole chat flow testable without a network call.
 */
export function buildMockAnswer(
  _query: string,
  products: RetrievedProduct[],
): string {
  if (products.length === 0) return OFF_TOPIC_REPLY;

  const lines = products.slice(0, 3).map((p) => {
    const stock =
      p.stock > 0 ? `พร้อมส่ง (เหลือ ${p.stock} ชิ้น)` : "ขณะนี้สินค้าหมด";
    return `• ${p.name} — ${formatBaht(p.price)} — ${stock}\n  ดูรายละเอียด: ${p.path}`;
  });

  return [
    "จากคำถามของคุณ ร้านเรามีสินค้าที่น่าจะตรงดังนี้ค่ะ",
    "",
    lines.join("\n"),
    "",
    "สอบถามรายละเอียดเพิ่มเติมเกี่ยวกับสินค้าเหล่านี้ได้เลยค่ะ",
  ].join("\n");
}
