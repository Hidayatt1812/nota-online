import { z } from "zod";

export const itemSchema = z.object({
  id: z.string(),
  description: z.string().min(1, "Description is required"),
  quantity: z.coerce.number().gt(0, "Qty must be greater than 0"),
  unit: z.string(),
  price: z.coerce.number().gt(0, "Price must be greater than 0"),
  discount: z.coerce.number().min(0).max(100),
  tax: z.coerce.number().min(0).max(100),
});

export const invoiceSchema = z.object({
  company: z.object({
    logo: z.string(),
    name: z.string(),
    address: z.string(),
    phone: z.string(),
    email: z.string(),
    website: z.string(),
    taxNumber: z.string(),
  }),
  customer: z.object({
    name: z.string().min(1, "Customer name is required"),
    company: z.string(),
    address: z.string(),
    phone: z.string(),
    email: z.string().email("Invalid email").or(z.literal("")),
  }),
  invoiceNumber: z.string().min(1, "Invoice number is required"),
  invoiceDate: z.string().min(1, "Invoice date is required"),
  dueDate: z.string(),
  currency: z.enum(["IDR", "USD", "EUR", "SGD", "MYR"]),
  status: z.enum(["paid", "unpaid", "pending"]),
  items: z.array(itemSchema).min(1, "Add at least one item"),
  shipping: z.coerce.number().min(0),
});

export type InvoiceFormValues = z.infer<typeof invoiceSchema>;
