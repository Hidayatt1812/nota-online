"use client";

import { forwardRef, useMemo } from "react";
import type { Invoice } from "@/types/invoice";
import { calculateTotals, lineTotal } from "@/lib/calculations";
import { formatCurrency } from "@/lib/currency";
import { formatDisplayDate } from "@/lib/date";

const C = {
  ink: "#1a2233",
  soft: "#5b6472",
  faint: "#8a93a3",
  line: "#e4e8ef",
  band: "#f5f7fb",
  brand: "#4f46e5",
  brandSoft: "#eef2ff",
};

const statusColor: Record<string, { bg: string; fg: string }> = {
  paid: { bg: "#dcfce7", fg: "#15803d" },
  unpaid: { bg: "#ffe4e6", fg: "#be123c" },
  pending: { bg: "#fef3c7", fg: "#b45309" },
};

/**
 * A4 invoice document. Rendered with explicit inline colors (not theme tokens)
 * so the PDF/print output is identical regardless of light/dark app theme.
 */
export const InvoicePreview = forwardRef<HTMLDivElement, { invoice: Invoice }>(
  function InvoicePreview({ invoice }, ref) {
    const totals = useMemo(() => calculateTotals(invoice), [invoice]);
    const cur = invoice.currency;
    const sc = statusColor[invoice.status];

    return (
      <div
        ref={ref}
        className="invoice-paper"
        style={{
          padding: "16mm 14mm",
          fontFamily: "var(--font-sans), Arial, sans-serif",
          fontSize: "10.5px",
          lineHeight: 1.5,
          color: C.ink,
          boxSizing: "border-box",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 24 }}>
          <div style={{ maxWidth: "55%" }}>
            {invoice.company.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={invoice.company.logo}
                alt="Company logo"
                style={{ maxHeight: 56, maxWidth: 180, objectFit: "contain", marginBottom: 10 }}
              />
            ) : (
              <div style={{ fontSize: 18, fontWeight: 700, color: C.ink, marginBottom: 4 }}>
                {invoice.company.name || "Your Company"}
              </div>
            )}
            {invoice.company.logo && invoice.company.name && (
              <div style={{ fontSize: 13, fontWeight: 700 }}>{invoice.company.name}</div>
            )}
            <div style={{ color: C.soft, whiteSpace: "pre-line", marginTop: 2 }}>
              {invoice.company.address}
            </div>
            <div style={{ color: C.soft, marginTop: 2 }}>
              {[invoice.company.phone, invoice.company.email].filter(Boolean).join("  •  ")}
            </div>
            {invoice.company.website && (
              <div style={{ color: C.brand, marginTop: 1 }}>{invoice.company.website}</div>
            )}
            {invoice.company.taxNumber && (
              <div style={{ color: C.faint, marginTop: 1 }}>Tax: {invoice.company.taxNumber}</div>
            )}
          </div>

          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 1, color: C.ink }}>
              INVOICE
            </div>
            <div style={{ color: C.soft, marginTop: 2 }}>{invoice.invoiceNumber}</div>
            <div
              style={{
                display: "inline-block",
                marginTop: 8,
                padding: "3px 12px",
                borderRadius: 999,
                fontSize: 10,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: 0.5,
                background: sc.bg,
                color: sc.fg,
              }}
            >
              {invoice.status}
            </div>
          </div>
        </div>

        {/* Meta band: bill to + dates */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 20,
            marginTop: 22,
            padding: "14px 16px",
            background: C.band,
            borderRadius: 12,
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6, color: C.faint }}>
              Bill To
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 4, color: C.ink }}>
              {invoice.customer.name || "Customer Name"}
            </div>
            {invoice.customer.company && (
              <div style={{ color: C.soft }}>{invoice.customer.company}</div>
            )}
            <div style={{ color: C.soft, whiteSpace: "pre-line", marginTop: 1 }}>
              {invoice.customer.address}
            </div>
            <div style={{ color: C.soft, marginTop: 1 }}>
              {[invoice.customer.phone, invoice.customer.email].filter(Boolean).join("  •  ")}
            </div>
          </div>
          <div style={{ textAlign: "right", minWidth: 160 }}>
            <MetaRow label="Invoice Date" value={formatDisplayDate(invoice.invoiceDate)} />
            <MetaRow label="Due Date" value={formatDisplayDate(invoice.dueDate)} />
            <MetaRow label="Currency" value={cur} />
            <div style={{ marginTop: 8, paddingTop: 8, borderTop: `1px solid ${C.line}` }}>
              <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6, color: C.faint }}>
                Balance Due
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, color: C.brand, marginTop: 2 }}>
                {formatCurrency(totals.balanceDue, cur)}
              </div>
            </div>
          </div>
        </div>

        {/* Items table */}
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 20 }}>
          <thead>
            <tr style={{ background: C.ink, color: "#fff" }}>
              <Th style={{ textAlign: "left", borderTopLeftRadius: 8 }}>#</Th>
              <Th style={{ textAlign: "left" }}>Description</Th>
              <Th style={{ textAlign: "center" }}>Qty</Th>
              <Th style={{ textAlign: "left" }}>Unit</Th>
              <Th style={{ textAlign: "right" }}>Price</Th>
              <Th style={{ textAlign: "center" }}>Disc</Th>
              <Th style={{ textAlign: "center" }}>Tax</Th>
              <Th style={{ textAlign: "right", borderTopRightRadius: 8 }}>Amount</Th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, i) => (
              <tr key={item.id} style={{ borderBottom: `1px solid ${C.line}` }}>
                <Td style={{ color: C.faint }}>{i + 1}</Td>
                <Td style={{ fontWeight: 600, color: C.ink }}>{item.description || "—"}</Td>
                <Td style={{ textAlign: "center" }}>{item.quantity}</Td>
                <Td>{item.unit}</Td>
                <Td style={{ textAlign: "right" }}>{formatCurrency(item.price, cur)}</Td>
                <Td style={{ textAlign: "center", color: item.discount ? C.ink : C.faint }}>
                  {item.discount ? `${item.discount}%` : "—"}
                </Td>
                <Td style={{ textAlign: "center", color: item.tax ? C.ink : C.faint }}>
                  {item.tax ? `${item.tax}%` : "—"}
                </Td>
                <Td style={{ textAlign: "right", fontWeight: 700 }}>
                  {formatCurrency(lineTotal(item), cur)}
                </Td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Summary + payment */}
        <div style={{ display: "flex", justifyContent: "space-between", gap: 24, marginTop: 20 }}>
          <div style={{ flex: 1, maxWidth: "52%" }}>
            {(invoice.payment.bankName || invoice.payment.accountNumber || invoice.payment.qris) && (
              <div
                style={{
                  border: `1px solid ${C.line}`,
                  borderRadius: 12,
                  padding: "12px 14px",
                }}
              >
                <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6, color: C.faint, marginBottom: 6 }}>
                  Payment Details
                </div>
                <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    {invoice.payment.bankName && <PayRow label="Bank" value={invoice.payment.bankName} />}
                    {invoice.payment.accountNumber && (
                      <PayRow label="Account No." value={invoice.payment.accountNumber} />
                    )}
                    {invoice.payment.accountHolder && (
                      <PayRow label="Holder" value={invoice.payment.accountHolder} />
                    )}
                    {invoice.payment.notes && (
                      <div style={{ color: C.soft, marginTop: 4 }}>{invoice.payment.notes}</div>
                    )}
                  </div>
                  {invoice.payment.qris && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={invoice.payment.qris}
                      alt="QRIS"
                      style={{ width: 74, height: 74, objectFit: "contain", borderRadius: 6 }}
                    />
                  )}
                </div>
              </div>
            )}
            {invoice.notes && (
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6, color: C.faint, marginBottom: 4 }}>
                  Notes
                </div>
                <div style={{ color: C.soft, whiteSpace: "pre-line" }}>{invoice.notes}</div>
              </div>
            )}
          </div>

          <div style={{ width: 240, flexShrink: 0 }}>
            <SumRow label="Subtotal" value={formatCurrency(totals.subtotal, cur)} />
            {totals.discountTotal > 0 && (
              <SumRow label="Discount" value={`- ${formatCurrency(totals.discountTotal, cur)}`} />
            )}
            {totals.taxTotal > 0 && (
              <SumRow label="Tax" value={formatCurrency(totals.taxTotal, cur)} />
            )}
            {totals.shipping > 0 && (
              <SumRow label="Shipping" value={formatCurrency(totals.shipping, cur)} />
            )}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 8,
                padding: "10px 12px",
                background: C.brandSoft,
                borderRadius: 10,
              }}
            >
              <span style={{ fontWeight: 700, color: C.ink }}>Grand Total</span>
              <span style={{ fontWeight: 800, color: C.brand, fontSize: 13 }}>
                {formatCurrency(totals.grandTotal, cur)}
              </span>
            </div>
            {totals.amountPaid > 0 && (
              <SumRow label="Amount Paid" value={`- ${formatCurrency(totals.amountPaid, cur)}`} />
            )}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 6,
                paddingTop: 8,
                borderTop: `1px solid ${C.line}`,
              }}
            >
              <span style={{ fontWeight: 700 }}>Balance Due</span>
              <span style={{ fontWeight: 800 }}>{formatCurrency(totals.balanceDue, cur)}</span>
            </div>
          </div>
        </div>

        {/* Signatures */}
        {(invoice.signature.seller || invoice.signature.customer ||
          invoice.signature.sellerName || invoice.signature.customerName) && (
          <div style={{ display: "flex", justifyContent: "space-between", gap: 40, marginTop: 34 }}>
            <SignBlock
              role="Customer"
              img={invoice.signature.customer}
              name={invoice.signature.customerName}
            />
            <SignBlock
              role="Authorized Signature"
              img={invoice.signature.seller}
              name={invoice.signature.sellerName || invoice.company.name}
            />
          </div>
        )}

        {/* Footer */}
        <div
          style={{
            marginTop: 30,
            paddingTop: 12,
            borderTop: `1px solid ${C.line}`,
            textAlign: "center",
            color: C.faint,
            fontSize: 9.5,
          }}
        >
          {invoice.company.name || "Nota Online"} — This is a computer-generated invoice.
        </div>
      </div>
    );
  }
);

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 16, marginTop: 3 }}>
      <span style={{ color: C.faint }}>{label}</span>
      <span style={{ fontWeight: 600, color: C.ink }}>{value}</span>
    </div>
  );
}

function PayRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
      <span style={{ color: C.faint }}>{label}</span>
      <span style={{ fontWeight: 600, color: C.ink }}>{value}</span>
    </div>
  );
}

function SumRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 12px" }}>
      <span style={{ color: C.soft }}>{label}</span>
      <span style={{ fontWeight: 600, color: C.ink }}>{value}</span>
    </div>
  );
}

function Th({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <th
      style={{
        padding: "8px 10px",
        fontSize: 9.5,
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: 0.4,
        ...style,
      }}
    >
      {children}
    </th>
  );
}

function Td({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <td style={{ padding: "8px 10px", verticalAlign: "top", ...style }}>{children}</td>;
}

function SignBlock({ role, img, name }: { role: string; img: string; name: string }) {
  return (
    <div style={{ flex: 1, textAlign: "center" }}>
      <div
        style={{
          height: 54,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
        }}
      >
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={`${role} signature`} style={{ maxHeight: 52, maxWidth: 160, objectFit: "contain" }} />
        )}
      </div>
      <div style={{ borderTop: `1px solid ${C.ink}`, marginTop: 4, paddingTop: 4 }}>
        <div style={{ fontWeight: 700, color: C.ink }}>{name || " "}</div>
        <div style={{ color: C.faint, fontSize: 9.5 }}>{role}</div>
      </div>
    </div>
  );
}
