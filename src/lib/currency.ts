import type { CurrencyCode } from "@/types/invoice";

interface CurrencyMeta {
  code: CurrencyCode;
  label: string;
  locale: string;
  symbol: string;
  fractionDigits: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  IDR: { code: "IDR", label: "Indonesian Rupiah", locale: "id-ID", symbol: "Rp", fractionDigits: 0 },
  USD: { code: "USD", label: "US Dollar", locale: "en-US", symbol: "$", fractionDigits: 2 },
  EUR: { code: "EUR", label: "Euro", locale: "de-DE", symbol: "€", fractionDigits: 2 },
  SGD: { code: "SGD", label: "Singapore Dollar", locale: "en-SG", symbol: "S$", fractionDigits: 2 },
  MYR: { code: "MYR", label: "Malaysian Ringgit", locale: "ms-MY", symbol: "RM", fractionDigits: 2 },
};

export const CURRENCY_LIST = Object.values(CURRENCIES);

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const meta = CURRENCIES[currency] ?? CURRENCIES.IDR;
  const safe = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat(meta.locale, {
      style: "currency",
      currency: meta.code,
      minimumFractionDigits: meta.fractionDigits,
      maximumFractionDigits: meta.fractionDigits,
    }).format(safe);
  } catch {
    return `${meta.symbol} ${safe.toFixed(meta.fractionDigits)}`;
  }
}

export function formatNumber(amount: number, currency: CurrencyCode): string {
  const meta = CURRENCIES[currency] ?? CURRENCIES.IDR;
  return new Intl.NumberFormat(meta.locale, {
    minimumFractionDigits: meta.fractionDigits,
    maximumFractionDigits: meta.fractionDigits,
  }).format(Number.isFinite(amount) ? amount : 0);
}
