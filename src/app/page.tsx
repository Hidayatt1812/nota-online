"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import {
  Download,
  Save,
  Printer,
  Share2,
  FilePlus2,
  Eye,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import { AppShell } from "@/components/app-shell";
import { InvoiceForm } from "@/components/invoice-form";
import { InvoicePreviewPanel } from "@/components/invoice-preview-panel";
import { SummaryCard } from "@/components/summary-card";
import { ShareDialog } from "@/components/share-dialog";
import { Button } from "@/components/ui/button";
import { useInvoiceStore } from "@/store/invoice-store";
import { useHistoryStore } from "@/store/history-store";
import { useSettingsStore } from "@/store/settings-store";
import { useMounted } from "@/hooks/use-mounted";
import { usePdf } from "@/hooks/use-pdf";
import { validateInvoice } from "@/lib/validate";
import { createNewInvoice } from "@/lib/defaults";
import { formatDateTime } from "@/lib/date";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const mounted = useMounted();
  const invoice = useInvoiceStore((s) => s.invoice);
  const setInvoice = useInvoiceStore((s) => s.setInvoice);
  const resetInvoice = useInvoiceStore((s) => s.resetInvoice);
  const lastSavedAt = useInvoiceStore((s) => s.lastSavedAt);
  const markSaved = useInvoiceStore((s) => s.markSaved);
  const saveInvoice = useHistoryStore((s) => s.saveInvoice);
  const getInvoice = useHistoryStore((s) => s.getInvoice);
  const settings = useSettingsStore((s) => s.settings);

  const [attempted, setAttempted] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [mobilePreview, setMobilePreview] = useState(false);

  const printRef = useRef<HTMLDivElement>(null);
  const { download, exporting } = usePdf();

  const validation = validateInvoice(invoice);
  const errors = attempted ? validation.errors : {};

  // Load an invoice from history when navigated with ?id=
  useEffect(() => {
    if (!mounted) return;
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (id) {
      const found = getInvoice(id);
      if (found) {
        setInvoice(found);
        toast.success("Invoice loaded");
      }
      window.history.replaceState({}, "", "/");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  // Autosave draft into history every 5s when it changes.
  const lastSerialized = useRef<string>("");
  useEffect(() => {
    const interval = setInterval(() => {
      const serialized = JSON.stringify(invoice);
      const hasContent = invoice.customer.name || invoice.items.some((i) => i.description);
      if (serialized !== lastSerialized.current && hasContent) {
        lastSerialized.current = serialized;
        saveInvoice(invoice);
        markSaved();
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [invoice, saveInvoice, markSaved]);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Invoice-${invoice.invoiceNumber}`,
  });

  const filename = `Invoice-${invoice.invoiceNumber || "draft"}.pdf`;

  const handleDownload = useCallback(() => {
    setAttempted(true);
    const v = validateInvoice(invoice);
    if (!v.valid) {
      toast.error("Please fix the highlighted fields first");
      return;
    }
    saveInvoice(invoice);
    markSaved();
    download(invoice, filename);
  }, [invoice, download, filename, saveInvoice, markSaved]);

  const handleSaveDraft = useCallback(() => {
    saveInvoice(invoice);
    markSaved();
    toast.success("Draft saved to history");
  }, [invoice, saveInvoice, markSaved]);

  const handleNew = useCallback(() => {
    resetInvoice(createNewInvoice(settings));
    setAttempted(false);
    toast.success("New blank invoice");
  }, [resetInvoice, settings]);

  const navActions = (
    <>
      <Button variant="ghost" size="sm" onClick={handleSaveDraft} className="hidden sm:inline-flex">
        <Save className="h-4 w-4" /> Save Draft
      </Button>
      <Button size="sm" onClick={handleDownload} loading={exporting}>
        <Download className="h-4 w-4" />
        <span className="hidden sm:inline">Download PDF</span>
      </Button>
    </>
  );

  return (
    <AppShell actions={navActions}>
      <div className="mx-auto max-w-[1600px] px-4 py-6 lg:px-8">
        {/* Page header + toolbar */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between no-print">
          <div>
            <h1 className="text-xl font-bold text-[var(--foreground)]">Create Invoice</h1>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--muted)]">
              {mounted && lastSavedAt ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
                  Autosaved · {formatDateTime(lastSavedAt)}
                </>
              ) : (
                "Fill in the form — the preview updates live."
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleNew}>
              <FilePlus2 className="h-4 w-4" /> New
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShareOpen(true)}>
              <Share2 className="h-4 w-4" /> Share
            </Button>
            <Button variant="outline" size="sm" onClick={() => handlePrint?.()}>
              <Printer className="h-4 w-4" /> Print
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="lg:hidden"
              onClick={() => setMobilePreview((v) => !v)}
            >
              <Eye className="h-4 w-4" /> {mobilePreview ? "Edit" : "Preview"}
            </Button>
          </div>
        </div>

        {/* Split layout — minmax(0,…) tracks so neither column can be pushed
            past the viewport by its own content (the A4 paper is 210mm wide). */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          {/* Form column */}
          <div className={cn("min-w-0", mobilePreview ? "hidden lg:block" : "block")}>
            <InvoiceForm errors={errors} />
            <div className="mt-5 lg:hidden">
              <SummaryCard />
            </div>
          </div>

          {/* Preview column */}
          <div className={cn("min-w-0", mobilePreview ? "block" : "hidden lg:block")}>
            <div className="lg:sticky lg:top-24">
              <div className="mb-4 hidden lg:block">
                <SummaryCard />
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--muted-bg)] p-4 sm:p-6">
                <div className="mb-3 flex items-center justify-between no-print">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                    Live Preview · A4
                  </span>
                  {exporting && (
                    <span className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Exporting…
                    </span>
                  )}
                </div>
                <div className="print-area min-w-0">
                  <InvoicePreviewPanel ref={printRef} invoice={invoice} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ShareDialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        invoice={invoice}
        onDownload={handleDownload}
      />
    </AppShell>
  );
}
