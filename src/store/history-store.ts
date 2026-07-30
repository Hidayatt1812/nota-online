"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Invoice } from "@/types/invoice";
import { uid } from "@/lib/utils";

interface HistoryState {
  invoices: Invoice[];
  lastDeleted: Invoice | null;
  saveInvoice: (invoice: Invoice) => void;
  deleteInvoice: (id: string) => void;
  undoDelete: () => Invoice | null;
  duplicateInvoice: (id: string) => Invoice | null;
  getInvoice: (id: string) => Invoice | undefined;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set, get) => ({
      invoices: [],
      lastDeleted: null,

      saveInvoice: (invoice) =>
        set((state) => {
          const stamped = { ...invoice, updatedAt: new Date().toISOString() };
          const idx = state.invoices.findIndex((i) => i.id === invoice.id);
          if (idx >= 0) {
            const next = [...state.invoices];
            next[idx] = stamped;
            return { invoices: next };
          }
          return { invoices: [stamped, ...state.invoices] };
        }),

      deleteInvoice: (id) =>
        set((state) => {
          const target = state.invoices.find((i) => i.id === id) ?? null;
          return {
            invoices: state.invoices.filter((i) => i.id !== id),
            lastDeleted: target,
          };
        }),

      undoDelete: () => {
        const { lastDeleted } = get();
        if (!lastDeleted) return null;
        set((state) => ({
          invoices: [lastDeleted, ...state.invoices],
          lastDeleted: null,
        }));
        return lastDeleted;
      },

      duplicateInvoice: (id) => {
        const original = get().invoices.find((i) => i.id === id);
        if (!original) return null;
        const now = new Date().toISOString();
        const copy: Invoice = {
          ...original,
          id: uid("inv"),
          invoiceNumber: `${original.invoiceNumber}-COPY`,
          status: "unpaid",
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ invoices: [copy, ...state.invoices] }));
        return copy;
      },

      getInvoice: (id) => get().invoices.find((i) => i.id === id),
    }),
    { name: "nota-history" }
  )
);
