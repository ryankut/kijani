"use server";

import { randomBytes, randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";
import { isUniqueViolation, priceCart } from "@/lib/order-server";
import { MAX_QTY } from "@/lib/orders";

const schema = z.object({
  items: z
    .array(z.object({ variantId: z.string().min(1).max(60), quantity: z.coerce.number().int().min(1).max(MAX_QTY) }))
    .min(1, "Your cart is empty.")
    .max(30),
  name: z.string().trim().min(2, "Please enter your full name.").max(100, "Name is too long."),
  phone: z.string().trim().min(1, "Phone number is required.").max(30, "Phone number is too long."),
  email: z.string().trim().max(120, "Email is too long."),
  fulfilment: z.enum(["PICKUP_NAIROBI", "PICKUP_MOMBASA", "DELIVERY"]),
  address: z.string().trim().max(300, "Address is too long."),
  note: z.string().trim().max(500, "Note is too long."),
  website: z.string().max(200),
});

export type CreateOrderResult =
  | { ok: true; orderNumber: string; token: string }
  | { ok: false; error: string };

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function newOrderNumber() {
  let s = "";
  for (let i = 0; i < 6; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return `KJ-${s}`;
}

export async function createOrder(input: unknown): Promise<CreateOrderResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const d = parsed.data;

  if (d.website) return { ok: false, error: "We could not place your order. Please try again." };

  const phone = normalizePhone(d.phone);
  if (!phone) return { ok: false, error: "Please enter a valid phone number." };
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) {
    return { ok: false, error: "Please enter a valid email address or leave it empty." };
  }
  if (d.fulfilment === "DELIVERY" && d.address.length < 5) {
    return { ok: false, error: "Please enter your delivery address." };
  }

  // Prices and stock are read from the database here.
  const lines = await priceCart(d.items);
  const bad = lines.find((l) => !l.available || l.quantity > l.stock);
  if (bad) {
    return {
      ok: false,
      error: bad.available
        ? `Only ${bad.stock} of ${bad.productName} (${bad.size}) left. Please update your cart.`
        : `${bad.productName} is no longer available. Please remove it from your cart.`,
    };
  }

  try {
    const recent = await db.order.count({
      where: { phone, createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) } },
    });
    if (recent >= 3) {
      return { ok: false, error: "You have placed several orders just now. Please contact us on WhatsApp." };
    }

    const subtotal = lines.reduce((n, l) => n + l.unitPrice * l.quantity, 0);
    const token = randomBytes(12).toString("hex");

    for (let attempt = 0; attempt < 5; attempt++) {
      const orderNumber = newOrderNumber();
      try {
        await db.order.create({
          data: {
            orderNumber,
            accessToken: token,
            name: d.name,
            phone,
            email: d.email || null,
            fulfilment: d.fulfilment,
            deliveryAddress: d.fulfilment === "DELIVERY" ? d.address : null,
            note: d.note || null,
            subtotal,
            items: {
              create: lines.map((l) => ({
                variantId: l.variantId,
                productName: l.productName,
                productSlug: l.productSlug,
                variantSize: l.size,
                unitPrice: l.unitPrice,
                quantity: l.quantity,
              })),
            },
          },
        });
        revalidatePath("/admin/orders");
        revalidatePath("/admin");
        return { ok: true, orderNumber, token };
      } catch (e) {
        if (isUniqueViolation(e)) continue;
        throw e;
      }
    }
    return { ok: false, error: "We could not create your order. Please try again." };
  } catch (e) {
    console.error("createOrder failed", e);
    return { ok: false, error: "We could not place your order. Please try again or contact us on WhatsApp." };
  }
}