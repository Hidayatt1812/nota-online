"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  Search,
  Trash2,
  Copy,
  Download,
  Pencil,
  FileText,
  Inbox,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { useHistoryStore } from "@/store/history-store";
import { useMounted } from "@/hooks/use-mounted";
import { calculateTotals } from "@/lib/calculations";
import { formatCurrency } from "@/lib/currency";
import { formatDisplayDate } from "@/lib/date";
import { exportInvoiceToPdf } from "@/lib/export-invoice";
import type { Invoice, InvoiceStatus } from "@/types/invoice";

type SortKey = "newest" | "oldest" | "amount-desc" | "amount-asc";

export default function HistoryPage() {
  const mounted = useMounted();
  const router = useRouter();
  const invoices = useHistoryStore((s) => s.invoices);
  const deleteInvoice = useHistoryStore((s) => s.deleteInvoice);
  const duplicateInvoice = useHistoryStore((s) => s.duplicateInvoice);
  const undoDelete = useHistoryStore((s) => s.undoDelete);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | InvoiceStatus>("all");
  const [sort, setSort] = useState<SortKey>("newest");

  const filtered = useMemo(() => {
    let list = [...invoices];
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (i) =>
          i.invoiceNumber.toLowerCase().includes(q) ||
          i.customer.name.toLowerCase().includes(q) ||
          i.customer.company.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") list = list.filter((i) => i.status === statusFilter);
    list.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return a.createdAt.localeCompare(b.createdAt);
        case "amount-desc":
          return calculateTotals(b).grandTotal - calculateTotals(a).grandTotal;
        case "amount-asc":
          return calculateTotals(a).grandTotal - calculateTotals(b).grandTotal;
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
    return list;
  }, [invoices, query, statusFilter, sort]);

  const handleDelete = (inv: Invoice) => {
    deleteInvoice(inv.id);
    toast(
      (t) => (
        <div className="flex items-center gap-3">
          <span className="text-sm">Invoice deleted</span>
          <button
            className="text-sm font-semibold text-[var(--primary)]"
            onClick={() => {
              undoDelete();
              toast.dismiss(t.id);
              toast.success("Restored");
            }}
          >
            Undo
          </button>
        </div>
      ),
      { icon: <Trash2 className="h-4 w-4 text-[var(--danger)]" />, duration: 5000 }
    );
  };

  const handleDuplicate = (id: string) => {
    duplicateInvoice(id);
    toast.success("Invoice duplicated");
  };

  const handleEdit = (id: string) => router.push(`/?id=${id}`);

  const handleDownload = async (invoice: Invoice) => {
    const t = toast.loading("Generating PDF…");
    try {
      await exportInvoiceToPdf(invoice, `Invoice-${invoice.invoiceNumber}.pdf`);
      toast.success("PDF downloaded", { id: t });
    } catch (e) {
      console.error(e);
      toast.error("Failed to generate PDF", { id: t });
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-[var(--foreground)]">Invoice History</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {mounted ? `${invoices.length} saved invoice${invoices.length === 1 ? "" : "s"}` : "Loading…"}
          </p>
        </div>

        {/* Toolbar */}
        <Card className="mb-5 p-4" animate={false}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <Input
                placeholder="Search by number, customer, company…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | InvoiceStatus)}
              className="sm:w-40"
            >
              <option value="all">All statuses</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
              <option value="pending">Pending</option>
            </Select>
            <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="sm:w-44">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="amount-desc">Amount: high to low</option>
              <option value="amount-asc">Amount: low to high</option>
            </Select>
          </div>
        </Card>

        {/* List */}
        {!mounted ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton h-20 rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState hasInvoices={invoices.length > 0} onNew={() => router.push("/")} />
        ) : (
          <div className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {filtered.map((inv) => {
                const totals = calculateTotals(inv);
                return (
                  <motion.div
                    key={inv.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card
                      animate={false}
                      className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--primary)]">
                          <FileText className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-semibold text-[var(--foreground)]">
                              {inv.invoiceNumber}
                            </p>
                            <StatusBadge status={inv.status} />
                          </div>
                          <p className="truncate text-sm text-[var(--muted)]">
                            {inv.customer.name || "No customer"}
                            {inv.customer.company ? ` · ${inv.customer.company}` : ""}
                          </p>
                          <p className="text-xs text-[var(--muted)]">{formatDisplayDate(inv.invoiceDate)}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="text-right">
                          <p className="text-sm font-bold text-[var(--foreground)]">
                            {formatCurrency(totals.grandTotal, inv.currency)}
                          </p>
                          <p className="text-xs text-[var(--muted)]">{inv.items.length} item(s)</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <IconBtn title="Edit" onClick={() => handleEdit(inv.id)}>
                            <Pencil className="h-4 w-4" />
                          </IconBtn>
                          <IconBtn title="Duplicate" onClick={() => handleDuplicate(inv.id)}>
                            <Copy className="h-4 w-4" />
                          </IconBtn>
                          <IconBtn title="Download PDF" onClick={() => handleDownload(inv)}>
                            <Download className="h-4 w-4" />
                          </IconBtn>
                          <IconBtn title="Delete" danger onClick={() => handleDelete(inv)}>
                            <Trash2 className="h-4 w-4" />
                          </IconBtn>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function IconBtn({
  children,
  onClick,
  title,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-label={title}
      className={
        "flex h-9 w-9 items-center justify-center rounded-lg text-[var(--muted)] transition-colors " +
        (danger
          ? "hover:bg-rose-50 hover:text-[var(--danger)] dark:hover:bg-rose-500/10"
          : "hover:bg-[var(--accent)] hover:text-[var(--primary)]")
      }
    >
      {children}
    </button>
  );
}

function EmptyState({ hasInvoices, onNew }: { hasInvoices: boolean; onNew: () => void }) {
  return (
    <Card className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--muted-bg)] text-[var(--muted)]">
        <Inbox className="h-7 w-7" />
      </span>
      <div>
        <p className="text-sm font-semibold text-[var(--foreground)]">
          {hasInvoices ? "No matching invoices" : "No invoices yet"}
        </p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {hasInvoices ? "Try adjusting your search or filters." : "Create your first invoice to see it here."}
        </p>
      </div>
      {!hasInvoices && (
        <Button onClick={onNew}>
          <FileText className="h-4 w-4" /> Create Invoice
        </Button>
      )}
    </Card>
  );
}
