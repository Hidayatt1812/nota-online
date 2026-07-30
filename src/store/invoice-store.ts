"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Company,
  Customer,
  Invoice,
  InvoiceItem,
  Payment,
  Signature,
} from "@/types/invoice";
import { createNewInvoice, createEmptyItem, DEFAULT_SETTINGS } from "@/lib/defaults";
import { uid } from "@/lib/utils";

interface InvoiceState {
  invoice: Invoice;
  lastSavedAt: string | null;
  setInvoice: (invoice: Invoice) => void;
  resetInvoice: (base?: Invoice) => void;
  updateCompany: (patch: Partial<Company>) => void;
  updateCustomer: (patch: Partial<Customer>) => void;
  updatePayment: (patch: Partial<Payment>) => void;
  updateSignature: (patch: Partial<Signature>) => void;
  updateField: <K extends keyof Invoice>(key: K, value: Invoice[K]) => void;
  addItem: () => void;
  updateItem: (id: string, patch: Partial<InvoiceItem>) => void;
  duplicateItem: (id: string) => void;
  removeItem: (id: string) => void;
  markSaved: () => void;
}

const touch = (inv: Invoice): Invoice => ({
  ...inv,
  updatedAt: new Date().toISOString(),
});

export const useInvoiceStore = create<InvoiceState>()(
  persist(
    (set) => ({
      invoice: createNewInvoice(DEFAULT_SETTINGS),
      lastSavedAt: null,

      setInvoice: (invoice) => set({ invoice }),
      resetInvoice: (base) =>
        set({ invoice: base ?? createNewInvoice(DEFAULT_SETTINGS) }),

      updateCompany: (patch) =>
        set((s) => ({ invoice: touch({ ...s.invoice, company: { ...s.invoice.company, ...patch } }) })),
      updateCustomer: (patch) =>
        set((s) => ({ invoice: touch({ ...s.invoice, customer: { ...s.invoice.customer, ...patch } }) })),
      updatePayment: (patch) =>
        set((s) => ({ invoice: touch({ ...s.invoice, payment: { ...s.invoice.payment, ...patch } }) })),
      updateSignature: (patch) =>
        set((s) => ({ invoice: touch({ ...s.invoice, signature: { ...s.invoice.signature, ...patch } }) })),

      updateField: (key, value) =>
        set((s) => ({ invoice: touch({ ...s.invoice, [key]: value }) })),

      addItem: () =>
        set((s) => ({
          invoice: touch({ ...s.invoice, items: [...s.invoice.items, createEmptyItem()] }),
        })),

      updateItem: (id, patch) =>
        set((s) => ({
          invoice: touch({
            ...s.invoice,
            items: s.invoice.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
          }),
        })),

      duplicateItem: (id) =>
        set((s) => {
          const idx = s.invoice.items.findIndex((it) => it.id === id);
          if (idx < 0) return s;
          const clone = { ...s.invoice.items[idx], id: uid("item") };
          const items = [...s.invoice.items];
          items.splice(idx + 1, 0, clone);
          return { invoice: touch({ ...s.invoice, items }) };
        }),

      removeItem: (id) =>
        set((s) => {
          const items = s.invoice.items.filter((it) => it.id !== id);
          return {
            invoice: touch({
              ...s.invoice,
              items: items.length ? items : [createEmptyItem()],
            }),
          };
        }),

      markSaved: () => set({ lastSavedAt: new Date().toISOString() }),
    }),
    { name: "nota-draft" }
  )
);
