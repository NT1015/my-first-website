"use server";

import { getDb, schema } from "@/db";
import { isLocale } from "@/i18n/config";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { contactSchema, formValues, quoteSchema, zodErrors, type FormState } from "@/lib/validation";
import { eq } from "drizzle-orm";

const QUOTE_KEYS = ["fullName", "company", "email", "phone", "productId", "productName", "quantity", "note"];
const CONTACT_KEYS = ["fullName", "email", "phone", "subject", "message"];

export async function submitQuote(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, QUOTE_KEYS);
  // Honeypot: real users never fill this hidden field.
  if (String(formData.get("website") ?? "")) return { status: "success", id: 0 };

  const parsed = quoteSchema.safeParse(values);
  if (!parsed.success) return { status: "error", errors: zodErrors(parsed.error), formError: "fixErrors", values };

  const ip = await clientIp();
  if (!rateLimit(`quote:${ip}`, 5, 10 * 60 * 1000)) return { status: "error", formError: "rateLimit", values };

  const localeRaw = String(formData.get("locale") ?? "");
  const locale = isLocale(localeRaw) ? localeRaw : "az";
  try {
    const db = await getDb();
    const data = parsed.data;
    let productId: number | null = null;
    if (data.productId) {
      const [p] = await db.select({ id: schema.products.id }).from(schema.products).where(eq(schema.products.id, data.productId));
      productId = p?.id ?? null;
    }
    const [row] = await db
      .insert(schema.quoteRequests)
      .values({
        fullName: data.fullName,
        company: data.company || null,
        email: data.email.toLowerCase(),
        phone: data.phone,
        productId,
        productName: data.productName,
        quantity: data.quantity,
        note: data.note || null,
        locale,
      })
      .returning({ id: schema.quoteRequests.id });
    return { status: "success", id: row.id };
  } catch (err) {
    console.error("[quote] failed to save request", err);
    return { status: "error", formError: "generic", values };
  }
}

export async function submitContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, CONTACT_KEYS);
  if (String(formData.get("website") ?? "")) return { status: "success" };

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return { status: "error", errors: zodErrors(parsed.error), formError: "fixErrors", values };

  const ip = await clientIp();
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000)) return { status: "error", formError: "rateLimit", values };

  const localeRaw = String(formData.get("locale") ?? "");
  try {
    const db = await getDb();
    const d = parsed.data;
    const [row] = await db
      .insert(schema.contactMessages)
      .values({
        fullName: d.fullName,
        email: d.email.toLowerCase(),
        phone: d.phone || null,
        subject: d.subject,
        message: d.message,
        locale: isLocale(localeRaw) ? localeRaw : "az",
      })
      .returning({ id: schema.contactMessages.id });
    return { status: "success", id: row.id };
  } catch (err) {
    console.error("[contact] failed to save message", err);
    return { status: "error", formError: "generic", values };
  }
}
