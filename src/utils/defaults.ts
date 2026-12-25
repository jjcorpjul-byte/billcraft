import type { InvoiceDocument } from '../types/invoice';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function plusDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function createBlankDocument(): InvoiceDocument {
  return {
    id: createId('doc'),
    docType: 'invoice',
    sheetAccent: '#14532D',
    invoiceNumber: 'INV-001',
    issueDate: todayIso(),
    dueDate: plusDaysIso(14),
    currency: 'USD',
    fromName: '',
    fromEmail: '',
    fromAddress: '',
    toName: '',
    toEmail: '',
    toAddress: '',
    items: [
      {
        id: createId('item'),
        description: '',
        quantity: 1,
        unitPrice: 0,
      },
    ],
    taxRate: 0,
    discountType: 'percent',
    discountValue: 0,
    notes: '',
    terms: 'Payment due within 14 days of issue date.',
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Clearly marked example data so users can test the live PDF preview
 * without presenting fabricated records as real business metrics (R-23, R-38).
 */
export function createSampleDocument(): InvoiceDocument {
  return {
    id: createId('doc'),
    docType: 'invoice',
    sheetAccent: '#14532D',
    invoiceNumber: 'INV-SAMPLE-01',
    issueDate: todayIso(),
    dueDate: plusDaysIso(14),
    currency: 'USD',
    fromName: 'Example Studio LLC',
    fromEmail: 'billing@example.com',
    fromAddress: '410 Market Street, Suite 200\nSan Francisco, CA 94105',
    toName: 'Sample Client Co.',
    toEmail: 'accounts@example.org',
    toAddress: '750 Congress Ave\nAustin, TX 78701',
    items: [
      {
        id: createId('item'),
        description: 'Product UI audit and responsive layout fixes',
        quantity: 12,
        unitPrice: 125,
      },
      {
        id: createId('item'),
        description: 'Checkout flow accessibility remediation',
        quantity: 6,
        unitPrice: 125,
      },
    ],
    taxRate: 8.25,
    discountType: 'percent',
    discountValue: 5,
    notes: 'ACH / Wire: Routing 000000000, Account 0000000000 (Sample)',
    terms: 'Net 14 days. Reference the invoice number on your transfer.',
    updatedAt: new Date().toISOString(),
  };
}
