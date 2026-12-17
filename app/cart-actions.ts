"use server";

import { z } from "zod";
import { priceCart } from "@/lib/order-server";

const itemsSchema = z
  .array(z.object({ variantId: z.string().min(1).max(60), quantity: z.coerce.number().int().min(1).max(50) }))
  .max(30);

export async function getCartLines(input: unknown) {
  const parsed = itemsSchema.safeParse(input);
  if (!parsed.success) return [];
  return priceCart(parsed.data);
}