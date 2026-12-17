import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { MAX_QTY, type PricedLine } from "@/lib/orders";

export type CartInput = { variantId: string; quantity: number }[];

// Prices always come from the database, never from the browser.
export async function priceCart(items: CartInput): Promise<PricedLine[]> {
  const merged = new Map<string, number>();
  for (const it of items) merged.set(it.variantId, (merged.get(it.variantId) ?? 0) + it.quantity);

  const variants = await db.productVariant.findMany({
    where: { id: { in: [...merged.keys()] } },
    include: {
      product: {
        select: {
          name: true,
          slug: true,
          isActive: true,
          images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } },
        },
      },
    },
  });
  const byId = new Map(variants.map((v) => [v.id, v]));

  return [...merged.entries()].map(([variantId, qty]): PricedLine => {
    const v = byId.get(variantId);
    if (!v) {
      return {
        variantId, productName: "Unavailable item", productSlug: "", size: "",
        unitPrice: 0, quantity: Math.min(qty, MAX_QTY), stock: 0, image: null, available: false,
      };
    }
    return {
      variantId,
      productName: v.product.name,
      productSlug: v.product.slug,
      size: v.size,
      unitPrice: v.price,
      quantity: Math.min(qty, MAX_QTY),
      stock: v.stock,
      image: v.product.images[0]?.url ?? null,
      available: v.product.isActive && v.stock > 0,
    };
  });
}

export function tokenMatches(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function isUniqueViolation(e: unknown) {
  return typeof e === "object" && e !== null && (e as { code?: string }).code === "P2002";
}