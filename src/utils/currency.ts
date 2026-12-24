import type { CalculatedTotals, CurrencyCode, InvoiceDocument } from '../types/invoice';

export interface CurrencyMeta {
  code: CurrencyCode;
  label: string;
  locale: string;
  decimals: number;
}

export const CURRENCIES: CurrencyMeta[] = [
  { code: 'USD', label: 'USD ($) - US Dollar', locale: 'en-US', decimals: 2 },
  { code: 'EUR', label: 'EUR (€) - Euro', locale: 'en-IE', decimals: 2 },
  { code: 'GBP', label: 'GBP (£) - British Pound', locale: 'en-GB', decimals: 2 },
  { code: 'AUD', label: 'AUD ($) - Australian Dollar', locale: 'en-AU', decimals: 2 },
  { code: 'CAD', label: 'CAD ($) - Canadian Dollar', locale: 'en-CA', decimals: 2 },
  { code: 'SGD', label: 'SGD ($) - Singapore Dollar', locale: 'en-SG', decimals: 2 },
  { code: 'JPY', label: 'JPY (¥) - Japanese Yen', locale: 'ja-JP', decimals: 0 },
  { code: 'IDR', label: 'IDR (Rp) - Indonesian Rupiah', locale: 'id-ID', decimals: 0 },
];

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const meta = CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0];
  const safeAmount = Number.isFinite(amount) ? amount : 0;

  return new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.code,
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  }).format(safeAmount);
}

export function calculateTotals(doc: InvoiceDocument): CalculatedTotals {
  const subtotal = doc.items.reduce((sum, item) => {
    const qty = Number.isFinite(item.quantity) && item.quantity > 0 ? item.quantity : 0;
    const price = Number.isFinite(item.unitPrice) && item.unitPrice >= 0 ? item.unitPrice : 0;
    return sum + qty * price;
  }, 0);

  const rawDiscount = Number.isFinite(doc.discountValue) && doc.discountValue > 0 ? doc.discountValue : 0;
  const discountAmount =
    doc.discountType === 'percent'
      ? Math.min(subtotal, subtotal * (Math.min(rawDiscount, 100) / 100))
      : Math.min(subtotal, rawDiscount);

  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const safeTaxRate = Number.isFinite(doc.taxRate) && doc.taxRate > 0 ? doc.taxRate : 0;
  const taxAmount = taxableAmount * (safeTaxRate / 100);
  const total = taxableAmount + taxAmount;

  return {
    subtotal,
    discountAmount,
    taxableAmount,
    taxAmount,
    total,
  };
}
