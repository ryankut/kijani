"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(100, "Name is too long."),
  phone: z.string().trim().min(1, "Phone number is required.").max(30, "Phone number is too long."),
  email: z.string().trim().max(120, "Email is too long."),
  location: z.enum(["NAIROBI", "VIRTUAL"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a preferred date."),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Choose a preferred time."),
  skinType: z.enum(["", "oily", "dry", "combination", "sensitive", "normal"]),
  concern: z.string().trim().max(1000, "Please keep your concern under 1000 characters."),
  website: z.string().max(200), // honeypot: real people never fill this
});

export type ConsultationResult = { ok: true } | { ok: false; error: string };

export async function createConsultation(input: unknown): Promise<ConsultationResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const d = parsed.data;

  // Bots fill the hidden field. Pretend it worked and save nothing.
  if (d.website) return { ok: true };

  const phone = normalizePhone(d.phone);
  if (!phone) return { ok: false, error: "Please enter a valid phone number." };

  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) {
    return { ok: false, error: "Please enter a valid email address or leave it empty." };
  }

  if (Number.isNaN(Date.parse(d.date))) return { ok: false, error: "Choose a valid date." };
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });
  if (d.date < today) return { ok: false, error: "Please choose today or a later date." };

  try {
    const recent = await db.consultation.count({
      where: { phone, createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) } },
    });
    if (recent > 0) {
      return { ok: false, error: "We already received your request. We will contact you shortly." };
    }

    await db.consultation.create({
      data: {
        name: d.name,
        phone,
        email: d.email || null,
        location: d.location,
        preferredDate: d.date,
        preferredTime: d.time,
        skinType: d.skinType || null,
        concern: d.concern || null,
      },
    });
  } catch (e) {
    console.error("createConsultation failed", e);
    return { ok: false, error: "We could not save your request. Please try again or contact us on WhatsApp." };
  }

  return { ok: true };
}