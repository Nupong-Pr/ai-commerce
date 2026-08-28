/**
 * Turns a cart (client-supplied productId + quantity) plus the *authoritative*
 * product rows read from the DB into priced order lines. Pure and Decimal-free so
 * it is unit-tested with plain objects; the server action feeds it fresh Prisma
 * rows (price coerced to number) inside the checkout transaction.
 */

export type RequestedItem = { productId: string; quantity: number };

/** Minimal shape the pricing needs from a product row. */
export type PricingProduct = {
  id: string;
  name: string;
  price: number;
  stock: number;
  isActive: boolean;
};

export type OrderLine = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  lineTotal: number;
};

export type PricedOrder = {
  lines: OrderLine[];
  total: number;
};

export class CheckoutError extends Error {
  code: "EMPTY" | "NOT_FOUND" | "INACTIVE" | "OUT_OF_STOCK";
  constructor(code: CheckoutError["code"], message: string) {
    super(message);
    this.name = "CheckoutError";
    this.code = code;
  }
}

/**
 * @throws {CheckoutError} when the cart is empty, references a missing/inactive
 *   product, or asks for more than the current stock.
 */
export function priceOrder(
  requested: RequestedItem[],
  products: PricingProduct[],
): PricedOrder {
  if (requested.length === 0) {
    throw new CheckoutError("EMPTY", "ตะกร้าว่างเปล่า");
  }

  const byId = new Map(products.map((p) => [p.id, p]));
  const lines: OrderLine[] = [];

  for (const { productId, quantity } of requested) {
    const qty = Math.floor(quantity);
    if (qty <= 0) continue;

    const product = byId.get(productId);
    if (!product) {
      throw new CheckoutError("NOT_FOUND", "มีสินค้าบางรายการไม่พร้อมจำหน่ายแล้ว");
    }
    if (!product.isActive) {
      throw new CheckoutError("INACTIVE", `"${product.name}" ไม่พร้อมจำหน่ายแล้ว`);
    }
    if (product.stock < qty) {
      throw new CheckoutError(
        "OUT_OF_STOCK",
        `"${product.name}" มีสินค้าไม่พอ (เหลือ ${product.stock} ชิ้น)`,
      );
    }

    lines.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: qty,
      lineTotal: round2(product.price * qty),
    });
  }

  if (lines.length === 0) {
    throw new CheckoutError("EMPTY", "ตะกร้าว่างเปล่า");
  }

  const total = round2(lines.reduce((sum, l) => sum + l.lineTotal, 0));
  return { lines, total };
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
