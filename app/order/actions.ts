"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";
import { isUniqueViolation, tokenMatches } from "@/lib/order-server";

export async function findOrder(formData: FormData) {
  let orderNumber = String(formData.get("orderNumber") ?? "").trim().toUpperCase();
  if (/^[A-Z0-9]{6}$/.test(orderNumber)) orderNumber = `KJ-${orderNumber}`;
  const phone = normalizePhone(String(formData.get("phone") ?? ""));

  let target: string | null = null;
  if (phone && /^KJ-[A-Z0-9]{6}$/.test(orderNumber)) {
    const order = await db.order.findUnique({
      where: { orderNumber },
      select: { phone: true, accessToken: true },
    });
    if (order && order.phone === phone) target = `/order/${orderNumber}?t=${order.accessToken}`;
  }
  redirect(target ?? `/order?error=${encodeURIComponent("We could not find an order with those details.")}`);
}

export async function saveMpesaCode(orderNumber: string, token: string, formData: FormData) {
  const back = `/order/${orderNumber}?t=${encodeURIComponent(token)}`;
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  if (!/^[A-Z0-9]{8,12}$/.test(code)) {
    redirect(`${back}&error=${encodeURIComponent("Enter the M-Pesa code from your payment message (letters and numbers only).")}`);
  }

  const order = await db.order.findUnique({
    where: { orderNumber },
    select: { id: true, accessToken: true, status: true },
  });
  if (!order || !tokenMatches(order.accessToken, token) || order.status !== "AWAITING_PAYMENT") redirect(back);

  let message: string | null = null;
  try {
    await db.order.update({ where: { id: order.id }, data: { mpesaCode: code } });
  } catch (e) {
    if (isUniqueViolation(e)) message = "This code was already used on another order. Please check it.";
    else throw e;
  }

  revalidatePath("/admin/orders");
  redirect(message ? `${back}&error=${encodeURIComponent(message)}` : back);
}