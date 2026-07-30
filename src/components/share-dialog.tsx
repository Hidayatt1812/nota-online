"use client";

import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Check, Mail, Download } from "lucide-react";
import toast from "react-hot-toast";
import { Dialog } from "./ui/dialog";
import { Button } from "./ui/button";
import type { Invoice } from "@/types/invoice";
import { calculateTotals } from "@/lib/calculations";
import { formatCurrency } from "@/lib/currency";

export function ShareDialog({
  open,
  onClose,
  invoice,
  onDownload,
}: {
  open: boolean;
  onClose: () => void;
  invoice: Invoice;
  onDownload: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/?invoice=${encodeURIComponent(invoice.invoiceNumber)}`;
  }, [invoice.invoiceNumber]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  };

  const emailInvoice = () => {
    const total = formatCurrency(calculateTotals(invoice).grandTotal, invoice.currency);
    const subject = encodeURIComponent(`Invoice ${invoice.invoiceNumber}`);
    const body = encodeURIComponent(
      `Hi ${invoice.customer.name || "there"},\n\n` +
        `Please find your invoice ${invoice.invoiceNumber} for a total of ${total}.\n\n` +
        `View online: ${shareUrl}\n\nThank you!`
    );
    window.location.href = `mailto:${invoice.customer.email}?subject=${subject}&body=${body}`;
  };

  return (
    <Dialog open={open} onClose={onClose} title="Share Invoice" description="Send this invoice or copy a shareable link">
      <div className="flex flex-col items-center gap-4">
        <div className="rounded-2xl border border-[var(--border)] bg-white p-4">
          <QRCodeSVG value={shareUrl || "https://nota.online"} size={148} level="M" />
        </div>
        <p className="text-center text-xs text-[var(--muted)]">
          Scan the QR code to open the invoice link
        </p>

        <div className="flex w-full items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--muted-bg)] px-3 py-2">
          <span className="min-w-0 flex-1 truncate text-sm text-[var(--muted)]">{shareUrl}</span>
          <Button size="sm" variant={copied ? "secondary" : "primary"} onClick={copyLink}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>

        <div className="grid w-full grid-cols-2 gap-2">
          <Button variant="outline" onClick={emailInvoice}>
            <Mail className="h-4 w-4" /> Email
          </Button>
          <Button
            onClick={() => {
              onDownload();
              onClose();
            }}
          >
            <Download className="h-4 w-4" /> Download PDF
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
