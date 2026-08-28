/**
 * Pure retrieval helpers — no Prisma, no `server-only` — so they unit-test
 * directly. `retrieval.ts` composes these with the DB query.
 */

/** Common Thai/English filler that shouldn't drive retrieval. */
const STOPWORDS = new Set([
  "ราคา", "เท่าไหร่", "เท่าไร", "กี่", "บาท", "มี", "ไหม", "มั้ย", "ครับ", "คะ", "ค่ะ",
  "คือ", "อะไร", "และ", "หรือ", "ของ", "ให้", "ขอ", "อยาก", "ได้", "the", "a", "an",
  "is", "are", "of", "for", "how", "much", "do", "you", "have", "any",
]);

export function tokenizeQuery(query: string): string[] {
  return Array.from(
    new Set(
      query
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
        .split(/\s+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 2 && !STOPWORDS.has(t)),
    ),
  ).slice(0, 6);
}

export type Rankable = { name: string; description: string; stock: number };

/** Pure ranker: term hit-count, with a small bump for name matches, then stock. */
export function rankProducts<T extends Rankable>(
  products: T[],
  terms: string[],
  limit: number,
): T[] {
  if (terms.length === 0) return products.slice(0, limit);
  return products
    .map((p) => {
      const name = p.name.toLowerCase();
      const hay = `${name} ${p.description.toLowerCase()}`;
      const score =
        terms.reduce((n, t) => n + (hay.includes(t) ? 1 : 0), 0) +
        (terms.some((t) => name.includes(t)) ? 1 : 0);
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.p.stock - a.p.stock)
    .slice(0, limit)
    .map((x) => x.p);
}
