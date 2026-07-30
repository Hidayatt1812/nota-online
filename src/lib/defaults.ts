import type { Invoice, InvoiceItem, Settings } from "@/types/invoice";
import { uid } from "./utils";
import { todayISO, addDaysISO, generateInvoiceNumber } from "./date";

export function createEmptyItem(defaultTax = 0): InvoiceItem {
  return {
    id: uid("item"),
    description: "",
    quantity: 1,
    unit: "pcs",
    price: 0,
    discount: 0,
    tax: defaultTax,
  };
}

export const DEFAULT_SETTINGS: Settings = {
  business: {
    logo: "",
    name: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    taxNumber: "",
  },
  defaultCurrency: "IDR",
  defaultTax: 0,
  invoicePrefix: "INV",
  invoiceFooter: "Thank you for your business!",
};

export function createNewInvoice(settings: Settings = DEFAULT_SETTINGS): Invoice {
  const now = new Date().toISOString();
  return {
    id: uid("inv"),
    company: { ...settings.business },
    customer: {
      name: "",
      company: "",
      address: "",
      phone: "",
      email: "",
    },
    invoiceNumber: generateInvoiceNumber(settings.invoicePrefix, 1),
    invoiceDate: todayISO(),
    dueDate: addDaysISO(todayISO(), 14),
    currency: settings.defaultCurrency,
    status: "unpaid",
    items: [createEmptyItem(settings.defaultTax)],
    shipping: 0,
    notes: settings.invoiceFooter || "Thank you for your purchase.",
    payment: {
      bankName: "",
      accountNumber: "",
      accountHolder: "",
      qris: "",
      notes: "",
    },
    signature: {
      customer: "",
      seller: "",
      customerName: "",
      sellerName: "",
    },
    createdAt: now,
    updatedAt: now,
  };
}
