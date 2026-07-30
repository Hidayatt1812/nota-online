"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Copy, Plus, Trash2 } from "lucide-react";
import { useInvoiceStore } from "@/store/invoice-store";
import { lineTotal } from "@/lib/calculations";
import { formatCurrency } from "@/lib/currency";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { cn } from "@/lib/utils";

export function InvoiceTable({ errors }: { errors: Record<string, string> }) {
  const items = useInvoiceStore((s) => s.invoice.items);
  const currency = useInvoiceStore((s) => s.invoice.currency);
  const updateItem = useInvoiceStore((s) => s.updateItem);
  const addItem = useInvoiceStore((s) => s.addItem);
  const duplicateItem = useInvoiceStore((s) => s.duplicateItem);
  const removeItem = useInvoiceStore((s) => s.removeItem);

  const num = (v: string) => (v === "" ? 0 : parseFloat(v));

  return (
    // Rows lay out against this container's width, not the viewport: the form
    // sits in a ~450px column even on a large screen.
    <div className="@container">
      <div className="flex flex-col gap-3">
        <AnimatePresence initial={false}>
          {items.map((item, idx) => {
            const descErr = errors[`items.${idx}.description`];
            const priceErr = errors[`items.${idx}.price`];
            const qtyErr = errors[`items.${idx}.quantity`];
            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, height: 0, y: -8 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <div className="rounded-xl border border-[var(--border)] bg-[var(--muted-bg)] p-3 transition-colors focus-within:border-[var(--primary)] focus-within:bg-[var(--card)]">
                  {/* Description + row actions */}
                  <div className="flex items-start gap-2">
                    <span
                      aria-hidden
                      className="mt-2.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-[11px] font-bold text-[var(--primary)]"
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <Input
                        aria-label={`Item ${idx + 1} description`}
                        placeholder="Item description"
                        value={item.description}
                        onChange={(e) => updateItem(item.id, { description: e.target.value })}
                        className={cn("font-medium", descErr && "border-[var(--danger)]")}
                      />
                      {descErr && (
                        <p className="mt-1 text-[11px] text-[var(--danger)]">{descErr}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <RowAction
                        label="Duplicate item"
                        onClick={() => duplicateItem(item.id)}
                        icon={Copy}
                      />
                      <RowAction
                        label="Delete item"
                        onClick={() => removeItem(item.id)}
                        icon={Trash2}
                        danger
                      />
                    </div>
                  </div>

                  {/* Numeric fields — 2 per row when narrow, one row when wide */}
                  <div className="mt-3 grid grid-cols-6 gap-2 @sm:gap-2.5">
                    <ItemField label="Qty" className="col-span-3 @sm:col-span-1">
                      <Input
                        aria-label="Quantity"
                        type="number"
                        min={0}
                        step="any"
                        inputMode="decimal"
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, { quantity: num(e.target.value) })}
                        className={cn(compact, qtyErr && "border-[var(--danger)]")}
                      />
                    </ItemField>
                    <ItemField label="Unit" className="col-span-3 @sm:col-span-1">
                      <Input
                        aria-label="Unit"
                        placeholder="pcs"
                        value={item.unit}
                        onChange={(e) => updateItem(item.id, { unit: e.target.value })}
                        className={compact}
                      />
                    </ItemField>
                    <ItemField label="Price" className="col-span-6 @sm:col-span-2">
                      <Input
                        aria-label="Unit price"
                        type="number"
                        min={0}
                        step="any"
                        inputMode="decimal"
                        value={item.price}
                        onChange={(e) => updateItem(item.id, { price: num(e.target.value) })}
                        className={cn(compact, "text-left", priceErr && "border-[var(--danger)]")}
                      />
                    </ItemField>
                    <ItemField label="Disc %" className="col-span-3 @sm:col-span-1">
                      <Input
                        aria-label="Discount percent"
                        type="number"
                        min={0}
                        max={100}
                        step="any"
                        inputMode="decimal"
                        value={item.discount}
                        onChange={(e) => updateItem(item.id, { discount: num(e.target.value) })}
                        className={compact}
                      />
                    </ItemField>
                    <ItemField label="Tax %" className="col-span-3 @sm:col-span-1">
                      <Input
                        aria-label="Tax percent"
                        type="number"
                        min={0}
                        max={100}
                        step="any"
                        inputMode="decimal"
                        value={item.tax}
                        onChange={(e) => updateItem(item.id, { tax: num(e.target.value) })}
                        className={compact}
                      />
                    </ItemField>
                  </div>

                  {/* Line total */}
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-[var(--border)] pt-2.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                      Amount
                    </span>
                    <span className="truncate text-sm font-bold tabular-nums text-[var(--foreground)]">
                      {formatCurrency(lineTotal(item), currency)}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {errors["items"] && <p className="mt-2 text-xs text-[var(--danger)]">{errors["items"]}</p>}

      <div className="mt-3 flex items-center justify-between gap-3">
        <Button variant="outline" size="sm" onClick={addItem}>
          <Plus className="h-4 w-4" /> Add Item
        </Button>
        <span className="text-xs text-[var(--muted)]">
          {items.length} {items.length === 1 ? "item" : "items"}
        </span>
      </div>
    </div>
  );
}

/** Numeric inputs sit in narrow tracks — trim the padding so digits still fit. */
const compact = "px-2.5 py-2 tabular-nums";

function ItemField({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("min-w-0 block", className)}>
      <span className="mb-1 block truncate text-[11px] font-medium text-[var(--muted)]">
        {label}
      </span>
      {children}
    </label>
  );
}

function RowAction({
  label,
  onClick,
  icon: Icon,
  danger,
}: {
  label: string;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-lg text-[var(--muted)] transition-colors ring-focus",
        danger
          ? "hover:bg-rose-50 hover:text-[var(--danger)] dark:hover:bg-rose-500/10"
          : "hover:bg-[var(--accent)] hover:text-[var(--primary)]"
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}
