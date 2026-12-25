export type DocType = 'invoice' | 'estimate';

export type SheetAccent = '#14532D' | '#1E3A5F' | '#9A3412' | '#18181B';

export type CurrencyCode =
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'AUD'
  | 'CAD'
  | 'SGD'
  | 'JPY'
  | 'IDR';

export type DiscountType = 'percent' | 'fixed';

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceDocument {
  id: string;
  docType: DocType;
  sheetAccent?: SheetAccent;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: CurrencyCode;
  fromName: string;
  fromEmail: string;
  fromAddress: string;
  toName: string;
  toEmail: string;
  toAddress: string;
  items: LineItem[];
  taxRate: number;
  discountType: DiscountType;
  discountValue: number;
  notes: string;
  terms: string;
  updatedAt: string;
}

export interface CalculatedTotals {
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  total: number;
}
