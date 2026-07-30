import { invoiceSchema } from "./schema";
import type { Invoice } from "@/types/invoice";

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

/**
 * Validates the invoice with Zod and returns a flat map of dot-path -> message,
 * e.g. { "customer.name": "Customer name is required", "items.0.price": "..." }
 */
export function validateInvoice(invoice: Invoice): ValidationResult {
  const result = invoiceSchema.safeParse(invoice);
  if (result.success) return { valid: true, errors: {} };

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".");
    if (!errors[key]) errors[key] = issue.message;
  }
  return { valid: false, errors };
}
