import "server-only";
import { prisma } from "@/lib/prisma";
import { rankProducts, tokenizeQuery } from "@/lib/ai/retrieval-rank";

/**
 * MVP retrieval for the product assistant: tokenise the question, run a
 * case-insensitive `contains` OR-scan over name/description, then rank by how
 * many terms hit. No vector DB — a Postgres `tsvector` GIN index would slot in
 * at the `prisma.product.findMany` call below via a raw-SQL migration later.
 */

export { rankProducts, tokenizeQuery } from "@/lib/ai/retrieval-rank";

export type RetrievedProduct = {
  id: string;
  name: string;
  price: number;
  stock: number;
  description: string;
  /** Storefront path so the model / mock can cite a working link. */
  path: string;
};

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
