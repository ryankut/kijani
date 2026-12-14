"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

const statusSchema = z.enum(["NEW", "CONFIRMED", "COMPLETED", "CANCELLED"]);

function refresh() {
  revalidatePath("/admin/consultations");
  revalidatePath("/admin");
}

export async function setConsultationStatus(id: string, status: string) {
  await requireAdmin();
  const parsed = statusSchema.safeParse(status);
  if (!parsed.success) return;
  await db.consultation.updateMany({ where: { id }, data: { status: parsed.data } });
  refresh();
}

export async function deleteConsultation(id: string) {
  await requireAdmin();
  await db.consultation.deleteMany({ where: { id } });
  refresh();
}