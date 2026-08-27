import { NextResponse } from "next/server";
import { getProducts } from "@/lib/dal";
import { productQuerySchema } from "@/lib/validations/product";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = productQuerySchema.safeParse(Object.fromEntries(searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid query" }, { status: 400 });
  }

  const result = await getProducts(parsed.data);
  return NextResponse.json(result);
}
