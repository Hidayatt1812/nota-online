"use client";

import { useCallback, useState } from "react";
import toast from "react-hot-toast";
import type { Invoice } from "@/types/invoice";
import { exportInvoiceToPdf } from "@/lib/export-invoice";

export function usePdf() {
  const [exporting, setExporting] = useState(false);

  const download = useCallback(async (invoice: Invoice, filename: string) => {
    setExporting(true);
    const t = toast.loading("Generating PDF…");
    try {
      await exportInvoiceToPdf(invoice, filename);
      toast.success("PDF downloaded", { id: t });
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF", { id: t });
    } finally {
      setExporting(false);
    }
  }, []);

  return { download, exporting };
}
