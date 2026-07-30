import type { Invoice, InvoiceItem, InvoiceTotals } from "@/types/invoice";

/** Line subtotal AFTER discount but BEFORE tax. */
export function lineNet(item: InvoiceItem): number {
  const gross = num(item.quantity) * num(item.price);
  const discount = gross * (num(item.discount) / 100);
  return gross - discount;
}

/** Tax amount for a single line (applied on the discounted net). */
export function lineTax(item: InvoiceItem): number {
  return lineNet(item) * (num(item.tax) / 100);
}

/** Display subtotal for the item column = net + tax. */
export function lineTotal(item: InvoiceItem): number {
  return lineNet(item) + lineTax(item);
}

export function calculateTotals(invoice: Invoice): InvoiceTotals {
  let subtotal = 0; // gross before discount
  let discountTotal = 0;
  let taxTotal = 0;

  for (const item of invoice.items) {
    const gross = num(item.quantity) * num(item.price);
    const discount = gross * (num(item.discount) / 100);
    const net = gross - discount;
    subtotal += gross;
    discountTotal += discount;
    taxTotal += net * (num(item.tax) / 100);
  }

  const shipping = num(invoice.shipping);
  const grandTotal = subtotal - discountTotal + taxTotal + shipping;
  const amountPaid = invoice.status === "paid" ? grandTotal : 0;
  const balanceDue = grandTotal - amountPaid;

  return {
    subtotal,
    discountTotal,
    taxTotal,
    shipping,
    grandTotal,
    amountPaid,
    balanceDue,
  };
}

function num(v: number | string | undefined): number {
  const n = typeof v === "string" ? parseFloat(v) : v ?? 0;
  return Number.isFinite(n) ? (n as number) : 0;
}
