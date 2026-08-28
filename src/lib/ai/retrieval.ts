import "server-only";
import { prisma } from "@/lib/prisma";

/**
 * MVP retrieval for the product assistant: tokenise the question, run a
 * case-insensitive `contains` OR-scan over name/description, then rank by how
 * many terms hit. No vector DB — a Postgres `tsvector` GIN index would slot in
 * at the `prisma.product.findMany` call below via a raw-SQL migration later.
 */

export type RetrievedProduct = {
  id: string;
  name: string;
  price: number;
  stock: number;
  description: string;
  /** Storefront path so the model / mock can cite a working link. */
  path: string;
};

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

type Rankable = { name: string; description: string; stock: number };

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

function shorten(text: string, max = 160): string {
  return text.length > max ? `${text.slice(0, max - 3)}...` : text;
}

export async function retrieveProducts(
  query: string,
  limit = 5,
): Promise<RetrievedProduct[]> {
  const terms = tokenizeQuery(query);

  const where = terms.length
    ? {
        isActive: true,
        OR: terms.flatMap((t) => [
          { name: { contains: t, mode: "insensitive" as const } },
          { description: { contains: t, mode: "insensitive" as const } },
        ]),
      }
    : { isActive: true, stock: { gt: 0 } };

  const rows = await prisma.product.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: terms.length ? limit * 4 : limit,
    select: { id: true, name: true, price: true, stock: true, description: true },
  });

  const ranked = rankProducts(
    rows.map((r) => ({ ...r, price: Number(r.price) })),
    terms,
    limit,
  );

  return ranked.map((r) => ({
    id: r.id,
    name: r.name,
    price: r.price,
    stock: r.stock,
    description: shorten(r.description),
    path: `/products/${r.id}`,
  }));
}
