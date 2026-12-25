import type {
  CurrencyCode,
  DiscountType,
  DocType,
  InvoiceDocument,
  LineItem,
  SheetAccent,
} from '../types/invoice';
import { calculateTotals, CURRENCIES, formatMoney } from '../utils/currency';
import { createId } from '../utils/defaults';

const SHEET_ACCENTS: { value: SheetAccent; label: string }[] = [
  { value: '#14532D', label: 'Forest Emerald' },
  { value: '#1E3A5F', label: 'Ink Navy' },
  { value: '#9A3412', label: 'Terracotta' },
  { value: '#18181B', label: 'Charcoal' },
];
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CopyIcon,
  PlusIcon,
  PrinterIcon,
  TrashIcon,
} from './Icons';

interface InvoiceEditorProps {
  doc: InvoiceDocument;
  onChange: (next: InvoiceDocument) => void;
  onSaveDraft: () => void;
  onPrint: () => void;
  onLoadSample: () => void;
  onResetBlank: () => void;
  statusMessage: { type: 'success' | 'error'; text: string } | null;
}

export function InvoiceEditor({
  doc,
  onChange,
  onSaveDraft,
  onPrint,
  onLoadSample,
  onResetBlank,
  statusMessage,
}: InvoiceEditorProps) {
  function updateField<K extends keyof InvoiceDocument>(field: K, value: InvoiceDocument[K]) {
    onChange({ ...doc, [field]: value });
  }

  function updateItem(id: string, patch: Partial<LineItem>) {
    onChange({
      ...doc,
      items: doc.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    });
  }

  function addItem() {
    onChange({
      ...doc,
      items: [
        ...doc.items,
        { id: createId('item'), description: '', quantity: 1, unitPrice: 0 },
      ],
    });
  }

  function duplicateItem(index: number) {
    const target = doc.items[index];
    if (!target) return;
    const copy: LineItem = { ...target, id: createId('item') };
    const nextItems = [...doc.items];
    nextItems.splice(index + 1, 0, copy);
    onChange({ ...doc, items: nextItems });
  }

  function removeItem(id: string) {
    onChange({
      ...doc,
      items: doc.items.filter((item) => item.id !== id),
    });
  }

  function moveItem(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= doc.items.length) return;
    const nextItems = [...doc.items];
    const [moved] = nextItems.splice(index, 1);
    nextItems.splice(targetIndex, 0, moved);
    onChange({ ...doc, items: nextItems });
  }

  return (
    <form
      className="editor-panel no-print"
      onSubmit={(e) => {
        e.preventDefault();
        onSaveDraft();
      }}
      noValidate
    >
      <div className="editor-toolbar">
        <div className="segmented-control" role="group" aria-label="Document type">
          {(['invoice', 'estimate'] as DocType[]).map((type) => (
            <button
              key={type}
              type="button"
              className={`segment-btn ${doc.docType === type ? 'is-active' : ''}`}
              aria-pressed={doc.docType === type}
              onClick={() => updateField('docType', type)}
            >
              {type === 'invoice' ? 'Invoice' : 'Estimate'}
            </button>
          ))}
        </div>

        <div className="toolbar-utility-btns">
          <button type="button" className="btn btn-ghost" onClick={onLoadSample}>
            Fill Sample
          </button>
          <button type="button" className="btn btn-ghost" onClick={onResetBlank}>
            Reset Blank
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`status-banner ${statusMessage.type === 'error' ? 'is-error' : 'is-success'}`}
          role={statusMessage.type === 'error' ? 'alert' : 'status'}
        >
          {statusMessage.text}
        </div>
      )}

      <fieldset className="editor-section">
        <div className="section-header-row">
          <legend className="section-legend">01 / Document Details</legend>
          <div className="accent-swatches" role="group" aria-label="Invoice ink color">
            {SHEET_ACCENTS.map((swatch) => {
              const active = (doc.sheetAccent ?? '#14532D') === swatch.value;
              return (
                <button
                  key={swatch.value}
                  type="button"
                  className={`swatch-btn ${active ? 'is-active' : ''}`}
                  style={{ '--swatch-color': swatch.value } as React.CSSProperties}
                  onClick={() => updateField('sheetAccent', swatch.value)}
                  aria-label={`Set document ink to ${swatch.label}`}
                  aria-pressed={active}
                  title={swatch.label}
                />
              );
            })}
          </div>
        </div>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="doc-number">
              {doc.docType === 'invoice' ? 'Invoice Number' : 'Estimate Number'}
            </label>
            <input
              id="doc-number"
              type="text"
              value={doc.invoiceNumber}
              onChange={(e) => updateField('invoiceNumber', e.target.value)}
              placeholder="INV-001"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="doc-currency">Currency</label>
            <select
              id="doc-currency"
              value={doc.currency}
              onChange={(e) => updateField('currency', e.target.value as CurrencyCode)}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="issue-date">Issue Date</label>
            <input
              id="issue-date"
              type="date"
              value={doc.issueDate}
              onChange={(e) => updateField('issueDate', e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="due-date">
              {doc.docType === 'invoice' ? 'Due Date' : 'Valid Until'}
            </label>
            <input
              id="due-date"
              type="date"
              value={doc.dueDate}
              onChange={(e) => updateField('dueDate', e.target.value)}
            />
          </div>
        </div>
      </fieldset>

      <div className="grid-2 parties-grid">
        <fieldset className="editor-section">
          <legend className="section-legend">02 / From (Your Details)</legend>
          <div className="field">
            <label htmlFor="from-name">Business or Full Name</label>
            <input
              id="from-name"
              type="text"
              value={doc.fromName}
              onChange={(e) => updateField('fromName', e.target.value)}
              placeholder="Your name or studio"
            />
          </div>
          <div className="field">
            <label htmlFor="from-email">Email</label>
            <input
              id="from-email"
              type="email"
              value={doc.fromEmail}
              onChange={(e) => updateField('fromEmail', e.target.value)}
              placeholder="you@domain.com"
            />
          </div>
          <div className="field">
            <label htmlFor="from-address">Address</label>
            <textarea
              id="from-address"
              rows={2}
              value={doc.fromAddress}
              onChange={(e) => updateField('fromAddress', e.target.value)}
              placeholder="Street address, city, postal code"
            />
          </div>
        </fieldset>

        <fieldset className="editor-section">
          <legend className="section-legend">Bill To (Client)</legend>
          <div className="field">
            <label htmlFor="to-name">Client or Company Name</label>
            <input
              id="to-name"
              type="text"
              value={doc.toName}
              onChange={(e) => updateField('toName', e.target.value)}
              placeholder="Client name"
            />
          </div>
          <div className="field">
            <label htmlFor="to-email">Client Email</label>
            <input
              id="to-email"
              type="email"
              value={doc.toEmail}
              onChange={(e) => updateField('toEmail', e.target.value)}
              placeholder="client@domain.com"
            />
          </div>
          <div className="field">
            <label htmlFor="to-address">Client Address</label>
            <textarea
              id="to-address"
              rows={2}
              value={doc.toAddress}
              onChange={(e) => updateField('toAddress', e.target.value)}
              placeholder="Client street, city, postal code"
            />
          </div>
        </fieldset>
      </div>

      <fieldset className="editor-section">
        <div className="section-header-row">
          <legend className="section-legend">03 / Line Items</legend>
          <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
            <PlusIcon />
            <span>Add Line Item</span>
          </button>
        </div>

        {doc.items.length === 0 ? (
          <div className="empty-items-box">
            <p>No line items yet. Add a line item to calculate totals.</p>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
              <PlusIcon />
              <span>Add first item</span>
            </button>
          </div>
        ) : (
          <div className="line-items-list">
            {doc.items.map((item, idx) => {
              const lineTotal =
                (Number.isFinite(item.quantity) ? item.quantity : 0) *
                (Number.isFinite(item.unitPrice) ? item.unitPrice : 0);

              return (
                <div key={item.id} className="line-item-card">
                  <div className="line-item-main">
                    <div className="field field-desc">
                      <label htmlFor={`item-desc-${item.id}`}>
                        Item {idx + 1} Description
                      </label>
                      <input
                        id={`item-desc-${item.id}`}
                        type="text"
                        value={item.description}
                        onChange={(e) =>
                          updateItem(item.id, { description: e.target.value })
                        }
                        placeholder="Service or deliverable description"
                      />
                    </div>

                    <div className="field field-num">
                      <label htmlFor={`item-qty-${item.id}`}>Qty</label>
                      <input
                        id={`item-qty-${item.id}`}
                        type="number"
                        min="0"
                        step="any"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(item.id, {
                            quantity: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                      />
                    </div>

                    <div className="field field-num">
                      <label htmlFor={`item-price-${item.id}`}>Unit Price</label>
                      <input
                        id={`item-price-${item.id}`}
                        type="number"
                        min="0"
                        step="any"
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateItem(item.id, {
                            unitPrice: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="line-item-footer">
                    <span className="line-item-total tabular-nums">
                      Line total: {formatMoney(lineTotal, doc.currency)}
                    </span>

                    <div className="line-item-actions">
                      <button
                        type="button"
                        className="btn btn-icon-sm"
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Move item ${idx + 1} up`}
                        title="Move up"
                      >
                        <ChevronUpIcon />
                      </button>
                      <button
                        type="button"
                        className="btn btn-icon-sm"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === doc.items.length - 1}
                        aria-label={`Move item ${idx + 1} down`}
                        title="Move down"
                      >
                        <ChevronDownIcon />
                      </button>
                      <button
                        type="button"
                        className="btn btn-icon-sm"
                        onClick={() => duplicateItem(idx)}
                        aria-label={`Duplicate item ${idx + 1}`}
                        title="Duplicate item"
                      >
                        <CopyIcon />
                      </button>
                      <button
                        type="button"
                        className="btn btn-icon-sm btn-danger-subtle"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove item ${idx + 1}`}
                        title="Remove item"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </fieldset>

      <fieldset className="editor-section">
        <legend className="section-legend">04 / Tax &amp; Discount</legend>
        <div className="grid-3">
          <div className="field">
            <label htmlFor="tax-rate">Tax Rate (%)</label>
            <input
              id="tax-rate"
              type="number"
              min="0"
              max="100"
              step="any"
              value={doc.taxRate}
              onChange={(e) =>
                updateField('taxRate', Math.max(0, Number(e.target.value) || 0))
              }
            />
          </div>

          <div className="field">
            <label htmlFor="discount-type">Discount Type</label>
            <select
              id="discount-type"
              value={doc.discountType}
              onChange={(e) => updateField('discountType', e.target.value as DiscountType)}
            >
              <option value="percent">Percentage (%)</option>
              <option value="fixed">Fixed Amount ({doc.currency})</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="discount-value">Discount Value</label>
            <input
              id="discount-value"
              type="number"
              min="0"
              step="any"
              value={doc.discountValue}
              onChange={(e) =>
                updateField('discountValue', Math.max(0, Number(e.target.value) || 0))
              }
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="editor-section">
        <legend className="section-legend">05 / Payment Notes &amp; Terms</legend>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="doc-notes">Payment Instructions</label>
            <textarea
              id="doc-notes"
              rows={3}
              value={doc.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Bank transfer details, payment link, or reference note"
            />
          </div>
          <div className="field">
            <label htmlFor="doc-terms">Terms</label>
            <textarea
              id="doc-terms"
              rows={3}
              value={doc.terms}
              onChange={(e) => updateField('terms', e.target.value)}
              placeholder="Payment terms or late fee policy"
            />
          </div>
        </div>
      </fieldset>

      <div className="editor-primary-actions">
        <div className="editor-live-total">
          <span className="live-total-label">
            {doc.docType === 'invoice' ? 'Total Due' : 'Estimated Total'}
          </span>
          <strong className="live-total-value mono-num">
            {formatMoney(calculateTotals(doc).total, doc.currency)}
          </strong>
        </div>
        <div className="editor-action-btns">
          <button type="submit" className="btn btn-secondary">
            Save Draft
          </button>
          <button type="button" className="btn btn-primary" onClick={onPrint}>
            <PrinterIcon />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>
    </form>
  );
}
