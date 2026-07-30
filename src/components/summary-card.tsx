"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
import { useInvoiceStore } from "@/store/invoice-store";
import { calculateTotals } from "@/lib/calculations";
import { formatCurrency } from "@/lib/currency";
import { Card } from "./ui/card";

export function SummaryCard() {
  const invoice = useInvoiceStore((s) => s.invoice);
  const totals = useMemo(() => calculateTotals(invoice), [invoice]);
  const cur = invoice.currency;

  const rows = [
    { label: "Subtotal", value: totals.subtotal },
    { label: "Discount", value: -totals.discountTotal, hide: totals.discountTotal === 0 },
    { label: "Tax", value: totals.taxTotal, hide: totals.taxTotal === 0 },
    { label: "Shipping", value: totals.shipping, hide: totals.shipping === 0 },
  ];

  return (
    <Card className="overflow-hidden" animate={false}>
      <div className="border-b border-[var(--border)] bg-gradient-to-br from-[var(--accent)] to-transparent px-5 py-4">
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">Grand Total</p>
        <motion.p
          key={totals.grandTotal}
          initial={{ opacity: 0.4, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1 text-2xl font-extrabold text-[var(--foreground)]"
        >
          {formatCurrency(totals.grandTotal, cur)}
        </motion.p>
      </div>
      <div className="space-y-1.5 p-5">
        {rows
          .filter((r) => !r.hide)
          .map((r) => (
            <div key={r.label} className="flex justify-between text-sm">
              <span className="text-[var(--muted)]">{r.label}</span>
              <span className="font-medium text-[var(--foreground)]">{formatCurrency(r.value, cur)}</span>
            </div>
          ))}
        {totals.amountPaid > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-[var(--muted)]">Amount Paid</span>
            <span className="font-medium text-[var(--success)]">- {formatCurrency(totals.amountPaid, cur)}</span>
          </div>
        )}
        <div className="mt-2 flex justify-between border-t border-[var(--border)] pt-3">
          <span className="font-semibold text-[var(--foreground)]">Balance Due</span>
          <span className="font-bold text-[var(--primary)]">{formatCurrency(totals.balanceDue, cur)}</span>
        </div>
      </div>
    </Card>
  );
}
