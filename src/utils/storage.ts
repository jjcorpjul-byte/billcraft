import type { InvoiceDocument } from '../types/invoice';

const STORAGE_KEY = 'billcraft_saved_drafts_v1';

export interface StorageResult {
  drafts: InvoiceDocument[];
  error: string | null;
}

function isValidLineItem(item: unknown): boolean {
  if (!item || typeof item !== 'object') return false;
  const record = item as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    typeof record.description === 'string' &&
    typeof record.quantity === 'number' &&
    typeof record.unitPrice === 'number'
  );
}

export function isValidInvoiceDocument(doc: unknown): doc is InvoiceDocument {
  if (!doc || typeof doc !== 'object') return false;
  const record = doc as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    (record.docType === 'invoice' || record.docType === 'estimate') &&
    typeof record.invoiceNumber === 'string' &&
    typeof record.currency === 'string' &&
    Array.isArray(record.items) &&
    record.items.every(isValidLineItem)
  );
}

export function loadDrafts(): StorageResult {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { drafts: [], error: null };
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        drafts: [],
        error: 'Saved draft data has an unexpected format. You can clear storage to start fresh.',
      };
    }
    const valid = parsed.filter(isValidInvoiceDocument);
    return { drafts: valid, error: null };
  } catch {
    return {
      drafts: [],
      error: 'Could not read saved drafts from browser storage.',
    };
  }
}

export function saveDraftToStorage(doc: InvoiceDocument): StorageResult {
  const current = loadDrafts();
  if (current.error) {
    return current;
  }

  const nextDoc: InvoiceDocument = {
    ...doc,
    updatedAt: new Date().toISOString(),
  };

  const existingIndex = current.drafts.findIndex((d) => d.id === nextDoc.id);
  const nextDrafts =
    existingIndex >= 0
      ? current.drafts.map((d, idx) => (idx === existingIndex ? nextDoc : d))
      : [nextDoc, ...current.drafts];

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDrafts));
    return { drafts: nextDrafts, error: null };
  } catch {
    return {
      drafts: current.drafts,
      error: 'Browser storage is full or unavailable. Export a JSON backup instead.',
    };
  }
}

export function deleteDraftFromStorage(id: string): StorageResult {
  const current = loadDrafts();
  const nextDrafts = current.drafts.filter((d) => d.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDrafts));
    return { drafts: nextDrafts, error: null };
  } catch {
    return {
      drafts: current.drafts,
      error: 'Could not update browser storage.',
    };
  }
}

export function clearAllDraftsFromStorage(): StorageResult {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return { drafts: [], error: null };
  } catch {
    return {
      drafts: [],
      error: 'Could not clear browser storage.',
    };
  }
}

export function replaceAllDraftsInStorage(drafts: InvoiceDocument[]): StorageResult {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
    return { drafts, error: null };
  } catch {
    return {
      drafts: [],
      error: 'Could not write imported drafts to browser storage.',
    };
  }
}

export function exportDraftsAsJson(drafts: InvoiceDocument[]): void {
  const payload = JSON.stringify(drafts, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `billcraft-drafts-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseImportedDrafts(raw: string): StorageResult {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        drafts: [],
        error: 'Invalid backup file: expected a JSON array of invoice drafts.',
      };
    }
    const valid = parsed.filter(isValidInvoiceDocument);
    if (valid.length === 0 && parsed.length > 0) {
      return {
        drafts: [],
        error: 'No valid Billcraft drafts were found in the selected file.',
      };
    }
    return { drafts: valid, error: null };
  } catch {
    return {
      drafts: [],
      error: 'Could not parse JSON file. Please select a valid Billcraft backup.',
    };
  }
}
