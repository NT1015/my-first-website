import { z } from "zod";

/** Error codes map to dictionary keys under `validation`. */
export type FieldErrorCode = "required" | "email" | "phone" | "quantity" | "tooLong";
export type FormState = {
  status: "idle" | "success" | "error";
  errors?: Record<string, FieldErrorCode>;
  formError?: "generic" | "rateLimit" | "fixErrors";
  id?: number;
  values?: Record<string, string>;
};

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { message: "tooLong" });

const requiredText = (max: number, min = 1) => text(max).min(min, { message: "required" });

export const phoneRegex = /^\+?[\d\s()\-]{7,24}$/;

export const quoteSchema = z.object({
  fullName: requiredText(120, 2),
  company: text(160).optional().default(""),
  email: z.string().trim().min(1, { message: "required" }).max(160, { message: "tooLong" }).email({ message: "email" }),
  phone: z.string().trim().min(1, { message: "required" }).regex(phoneRegex, { message: "phone" }),
  productId: z.coerce.number().int().positive().optional().catch(undefined),
  productName: requiredText(200, 2),
  quantity: z.coerce
    .number({ message: "quantity" })
    .int({ message: "quantity" })
    .min(1, { message: "quantity" })
    .max(100000, { message: "quantity" }),
  note: text(2000).optional().default(""),
});

export const contactSchema = z.object({
  fullName: requiredText(120, 2),
  email: z.string().trim().min(1, { message: "required" }).max(160, { message: "tooLong" }).email({ message: "email" }),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || phoneRegex.test(v), { message: "phone" })
    .optional()
    .default(""),
  subject: requiredText(200, 2),
  message: requiredText(4000, 5),
});

export function zodErrors(error: z.ZodError): Record<string, FieldErrorCode> {
  const out: Record<string, FieldErrorCode> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (out[key]) continue;
    const msg = issue.message as FieldErrorCode;
    out[key] = (["required", "email", "phone", "quantity", "tooLong"] as const).includes(msg) ? msg : "required";
  }
  return out;
}

export function formValues(formData: FormData, keys: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of keys) {
    const v = formData.get(k);
    if (typeof v === "string") out[k] = v.slice(0, 4000);
  }
  return out;
}
