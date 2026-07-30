export type CurrencyCode = "IDR" | "USD" | "EUR" | "SGD" | "MYR";

export type InvoiceStatus = "paid" | "unpaid" | "pending";

export interface Company {
  logo: string; // data URL
  name: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  taxNumber: string;
}

export interface Customer {
  name: string;
  company: string;
  address: string;
  phone: string;
  email: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  price: number;
  discount: number; // percent
  tax: number; // percent
}

export interface Payment {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  qris: string; // data URL
  notes: string;
}

export interface Signature {
  customer: string; // data URL
  seller: string; // data URL
  customerName: string;
  sellerName: string;
}

export interface Invoice {
  id: string;
  company: Company;
  customer: Customer;
  invoiceNumber: string;
  invoiceDate: string; // ISO yyyy-mm-dd
  dueDate: string;
  currency: CurrencyCode;
  status: InvoiceStatus;
  items: InvoiceItem[];
  shipping: number;
  notes: string;
  payment: Payment;
  signature: Signature;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  business: Company;
  defaultCurrency: CurrencyCode;
  defaultTax: number;
  invoicePrefix: string;
  invoiceFooter: string;
}

export interface InvoiceTotals {
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  shipping: number;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
}
