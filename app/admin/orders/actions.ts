"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

function refresh() {
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

function notice(message: string): never {
  redirect(`/admin/orders?notice=${encodeURIComponent(message)}`);
}

export async function markPaid(id: string) {
  await requireAdmin();
  const short: string[] = [];

  await db.$transaction(async (tx) => {
    const claimed = await tx.order.updateMany({
      where: { id, status: "AWAITING_PAYMENT" },
      data: { status: "PAID", paidAt: new Date() },
    });
    if (claimed.count === 0) return;

    const items = await tx.orderItem.findMany({ where: { orderId: id } });
    for (const item of items) {
      if (!item.variantId) continue;
      const variant = await tx.productVariant.findUnique({
        where: { id: item.variantId },
        select: { stock: true },
      });
      if (!variant) continue;
      const take = Math.min(variant.stock, item.quantity);
      if (take < item.quantity) short.push(`${item.productName} (${item.variantSize})`);
      if (take > 0) {
        await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { decrement: take } } });
        await tx.orderItem.update({ where: { id: item.id }, data: { stockTaken: take } });
      }
    }
  });

  refresh();
  if (short.length) notice(`Marked paid, but stock was too low for: ${short.join(", ")}. Check your inventory.`);
}

export async function completeOrder(id: string) {
  await requireAdmin();
  await db.order.updateMany({ where: { id, status: "PAID" }, data: { status: "COMPLETED" } });
  refresh();
}

export async function cancelOrder(id: string) {
  await requireAdmin();
  await db.$transaction(async (tx) => {
    const claimed = await tx.order.updateMany({
      where: { id, status: { in: ["AWAITING_PAYMENT", "PAID", "COMPLETED"] } },
      data: { status: "CANCELLED" },
    });
    if (claimed.count === 0) return;

    // Put back any stock this order had taken.
    const items = await tx.orderItem.findMany({ where: { orderId: id, stockTaken: { gt: 0 } } });
    for (const item of items) {
      if (item.variantId) {
        await tx.productVariant.updateMany({
          where: { id: item.variantId },
          data: { stock: { increment: item.stockTaken } },
        });
      }
      await tx.orderItem.update({ where: { id: item.id }, data: { stockTaken: 0 } });
    }
  });
  refresh();
}

export async function setDeliveryFee(id: string, formData: FormData) {
  await requireAdmin();
  const fee = Number(formData.get("fee"));
  if (!Number.isInteger(fee) || fee < 0 || fee > 100000) notice("Enter the delivery fee in whole shillings.");
  await db.order.updateMany({
    where: { id, fulfilment: "DELIVERY", status: "AWAITING_PAYMENT" },
    data: { deliveryFee: fee },
  });
  refresh();
}