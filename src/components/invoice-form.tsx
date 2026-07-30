"use client";

import {
  Building2,
  User,
  FileText,
  Table2,
  Wallet,
  StickyNote,
  PenLine,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import { useInvoiceStore } from "@/store/invoice-store";
import { useSettingsStore } from "@/store/settings-store";
import { SectionCard } from "./ui/card";
import { Field, Input, Select, Textarea } from "./ui/input";
import { ImageUpload } from "./ui/image-upload";
import { InvoiceTable } from "./invoice-table";
import { Button } from "./ui/button";
import { CURRENCY_LIST } from "@/lib/currency";
import { generateInvoiceNumber } from "@/lib/date";
import type { CurrencyCode, InvoiceStatus } from "@/types/invoice";

export function InvoiceForm({ errors }: { errors: Record<string, string> }) {
  const invoice = useInvoiceStore((s) => s.invoice);
  const updateCompany = useInvoiceStore((s) => s.updateCompany);
  const updateCustomer = useInvoiceStore((s) => s.updateCustomer);
  const updatePayment = useInvoiceStore((s) => s.updatePayment);
  const updateSignature = useInvoiceStore((s) => s.updateSignature);
  const updateField = useInvoiceStore((s) => s.updateField);
  const settings = useSettingsStore((s) => s.settings);

  const num = (v: string) => (v === "" ? 0 : parseFloat(v));

  return (
    <div className="flex flex-col gap-5">
      {/* Company */}
      <SectionCard title="Company Information" icon={Building2} description="Your business details on the invoice">
        <div className="grid gap-4 @2xl:grid-cols-[11rem_1fr]">
          <div className="w-full max-w-[14rem] @2xl:max-w-none">
            <ImageUpload
              value={invoice.company.logo}
              onChange={(v) => updateCompany({ logo: v })}
              label="Company logo"
              aspect="aspect-[3/2]"
            />
          </div>
          <div className="grid gap-3 @sm:grid-cols-2">
            <Field label="Company Name" className="@sm:col-span-2">
              <Input value={invoice.company.name} onChange={(e) => updateCompany({ name: e.target.value })} placeholder="Acme Inc." />
            </Field>
            <Field label="Phone">
              <Input value={invoice.company.phone} onChange={(e) => updateCompany({ phone: e.target.value })} placeholder="+62 812 3456 7890" />
            </Field>
            <Field label="Email">
              <Input value={invoice.company.email} onChange={(e) => updateCompany({ email: e.target.value })} placeholder="hello@acme.com" />
            </Field>
            <Field label="Website">
              <Input value={invoice.company.website} onChange={(e) => updateCompany({ website: e.target.value })} placeholder="acme.com" />
            </Field>
            <Field label="Tax Number (optional)">
              <Input value={invoice.company.taxNumber} onChange={(e) => updateCompany({ taxNumber: e.target.value })} placeholder="NPWP / VAT" />
            </Field>
            <Field label="Address" className="@sm:col-span-2">
              <Textarea value={invoice.company.address} onChange={(e) => updateCompany({ address: e.target.value })} placeholder="Street, City, Country" className="min-h-[70px]" />
            </Field>
          </div>
        </div>
      </SectionCard>

      {/* Customer */}
      <SectionCard title="Customer Information" icon={User} description="Who this invoice is billed to">
        <div className="grid gap-3 @sm:grid-cols-2">
          <Field label="Customer Name" error={errors["customer.name"]}>
            <Input value={invoice.customer.name} onChange={(e) => updateCustomer({ name: e.target.value })} placeholder="John Doe" className={errors["customer.name"] ? "border-[var(--danger)]" : ""} />
          </Field>
          <Field label="Company">
            <Input value={invoice.customer.company} onChange={(e) => updateCustomer({ company: e.target.value })} placeholder="Company (optional)" />
          </Field>
          <Field label="Phone">
            <Input value={invoice.customer.phone} onChange={(e) => updateCustomer({ phone: e.target.value })} placeholder="+62 ..." />
          </Field>
          <Field label="Email" error={errors["customer.email"]}>
            <Input value={invoice.customer.email} onChange={(e) => updateCustomer({ email: e.target.value })} placeholder="john@example.com" className={errors["customer.email"] ? "border-[var(--danger)]" : ""} />
          </Field>
          <Field label="Address" className="@sm:col-span-2">
            <Textarea value={invoice.customer.address} onChange={(e) => updateCustomer({ address: e.target.value })} placeholder="Billing address" className="min-h-[70px]" />
          </Field>
        </div>
      </SectionCard>

      {/* Invoice info */}
      <SectionCard title="Invoice Details" icon={FileText} description="Numbering, dates, currency and status">
        <div className="grid gap-3 @sm:grid-cols-2">
          <Field label="Invoice Number" error={errors["invoiceNumber"]}>
            <div className="flex gap-2">
              <Input value={invoice.invoiceNumber} onChange={(e) => updateField("invoiceNumber", e.target.value)} className={errors["invoiceNumber"] ? "border-[var(--danger)]" : ""} />
              <Button
                variant="outline"
                size="icon"
                type="button"
                title="Auto-generate number"
                onClick={() => {
                  updateField("invoiceNumber", generateInvoiceNumber(settings.invoicePrefix, Math.floor(Math.random() * 900) + 1));
                  toast.success("Invoice number generated");
                }}
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </Field>
          <Field label="Status">
            <Select value={invoice.status} onChange={(e) => updateField("status", e.target.value as InvoiceStatus)}>
              <option value="unpaid">Unpaid</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
            </Select>
          </Field>
          <Field label="Invoice Date" error={errors["invoiceDate"]}>
            <Input type="date" value={invoice.invoiceDate} onChange={(e) => updateField("invoiceDate", e.target.value)} />
          </Field>
          <Field label="Due Date">
            <Input type="date" value={invoice.dueDate} onChange={(e) => updateField("dueDate", e.target.value)} />
          </Field>
          <Field label="Currency">
            <Select value={invoice.currency} onChange={(e) => updateField("currency", e.target.value as CurrencyCode)}>
              {CURRENCY_LIST.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Shipping Cost">
            <Input type="number" min={0} step="any" value={invoice.shipping} onChange={(e) => updateField("shipping", num(e.target.value))} />
          </Field>
        </div>
      </SectionCard>

      {/* Items */}
      <SectionCard title="Items" icon={Table2} description="Add products or services">
        <InvoiceTable errors={errors} />
      </SectionCard>

      {/* Payment */}
      <SectionCard title="Payment Information" icon={Wallet} description="How the customer can pay">
        <div className="grid gap-4 @2xl:grid-cols-[1fr_9rem]">
          <div className="grid gap-3 @sm:grid-cols-2">
            <Field label="Bank Name">
              <Input value={invoice.payment.bankName} onChange={(e) => updatePayment({ bankName: e.target.value })} placeholder="BCA / Mandiri ..." />
            </Field>
            <Field label="Account Number">
              <Input value={invoice.payment.accountNumber} onChange={(e) => updatePayment({ accountNumber: e.target.value })} placeholder="1234567890" />
            </Field>
            <Field label="Account Holder">
              <Input value={invoice.payment.accountHolder} onChange={(e) => updatePayment({ accountHolder: e.target.value })} placeholder="Account holder name" />
            </Field>
            <Field label="Payment Notes">
              <Input value={invoice.payment.notes} onChange={(e) => updatePayment({ notes: e.target.value })} placeholder="e.g. Pay within 7 days" />
            </Field>
          </div>
          <Field label="QRIS (optional)" className="max-w-[11rem] @2xl:max-w-none">
            <ImageUpload value={invoice.payment.qris} onChange={(v) => updatePayment({ qris: v })} label="QRIS image" aspect="aspect-square" />
          </Field>
        </div>
      </SectionCard>

      {/* Notes */}
      <SectionCard title="Notes" icon={StickyNote} description="A message shown at the bottom of the invoice">
        <Textarea value={invoice.notes} onChange={(e) => updateField("notes", e.target.value)} placeholder="Thank you for your purchase." />
      </SectionCard>

      {/* Signature */}
      <SectionCard title="Signatures" icon={PenLine} description="Upload signature images (optional)">
        <div className="grid gap-4 @md:grid-cols-2">
          <div className="space-y-3">
            <Field label="Customer Signature Name">
              <Input value={invoice.signature.customerName} onChange={(e) => updateSignature({ customerName: e.target.value })} placeholder="Customer name" />
            </Field>
            <ImageUpload value={invoice.signature.customer} onChange={(v) => updateSignature({ customer: v })} label="Customer signature" aspect="aspect-[3/1]" />
          </div>
          <div className="space-y-3">
            <Field label="Seller Signature Name">
              <Input value={invoice.signature.sellerName} onChange={(e) => updateSignature({ sellerName: e.target.value })} placeholder="Authorized name" />
            </Field>
            <ImageUpload value={invoice.signature.seller} onChange={(v) => updateSignature({ seller: v })} label="Seller signature" aspect="aspect-[3/1]" />
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
