import type { InvoiceDocument } from '../types/invoice';
import { calculateTotals, formatMoney } from '../utils/currency';

interface InvoicePreviewProps {
  doc: InvoiceDocument;
}

function formatDisplayDate(iso: string): string {
  if (!iso) return 'Not set';
  const parsed = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}

export function InvoicePreview({ doc }: InvoicePreviewProps) {
  const totals = calculateTotals(doc);
  const titleLabel = doc.docType === 'invoice' ? 'INVOICE' : 'ESTIMATE';
  const dateLabel = doc.docType === 'invoice' ? 'Due Date' : 'Valid Until';
  const sheetAccent = doc.sheetAccent ?? '#14532D';

  const hasAnySender = Boolean(doc.fromName.trim() || doc.fromEmail.trim() || doc.fromAddress.trim());
  const hasAnyClient = Boolean(doc.toName.trim() || doc.toEmail.trim() || doc.toAddress.trim());

  return (
    <div className="preview-wrapper">
      <div className="preview-meta-bar no-print">
        <span className="preview-meta-label">Live Paper Sheet (A4 / Letter)</span>
        <span className="preview-meta-currency mono-num">{doc.currency}</span>
      </div>

      <div className="preview-desk">
        <article
          className="invoice-sheet"
          aria-label="Document print preview"
          style={{ '--sheet-accent': sheetAccent } as React.CSSProperties}
        >
          <div className="sheet-top">
            <div>
              <p className="sheet-doc-type">{titleLabel}</p>
              <p className="sheet-doc-number mono-num">
                {doc.invoiceNumber.trim() || '[Document Number]'}
              </p>
            </div>
            <div className="sheet-dates">
              <div className="sheet-date-row">
                <span className="sheet-muted">Issued</span>
                <span className="mono-num">{formatDisplayDate(doc.issueDate)}</span>
              </div>
              <div className="sheet-date-row">
                <span className="sheet-muted">{dateLabel}</span>
                <span className="mono-num">{formatDisplayDate(doc.dueDate)}</span>
              </div>
            </div>
          </div>

          <div className="sheet-parties">
            <div className="sheet-party">
              <p className="sheet-section-label">From</p>
              {hasAnySender ? (
                <>
                  {doc.fromName.trim() && <p className="sheet-party-name">{doc.fromName}</p>}
                  {doc.fromEmail.trim() && <p className="sheet-party-detail">{doc.fromEmail}</p>}
                  {doc.fromAddress.trim() && (
                    <p className="sheet-party-detail pre-line">{doc.fromAddress}</p>
                  )}
                </>
              ) : (
                <p className="sheet-placeholder">Your business name and contact details</p>
              )}
            </div>

            <div className="sheet-party">
              <p className="sheet-section-label">Bill To</p>
              {hasAnyClient ? (
                <>
                  {doc.toName.trim() && <p className="sheet-party-name">{doc.toName}</p>}
                  {doc.toEmail.trim() && <p className="sheet-party-detail">{doc.toEmail}</p>}
                  {doc.toAddress.trim() && (
                    <p className="sheet-party-detail pre-line">{doc.toAddress}</p>
                  )}
                </>
              ) : (
                <p className="sheet-placeholder">Client name and billing address</p>
              )}
            </div>
          </div>

          <table className="sheet-table">
            <thead>
              <tr>
                <th scope="col" className="col-desc">Description</th>
                <th scope="col" className="col-qty">Qty</th>
                <th scope="col" className="col-rate">Rate</th>
                <th scope="col" className="col-amount">Amount</th>
              </tr>
            </thead>
            <tbody>
              {doc.items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="sheet-empty-row">
                    No line items added yet.
                  </td>
                </tr>
              ) : (
                doc.items.map((item) => {
                  const lineAmount =
                    (Number.isFinite(item.quantity) ? item.quantity : 0) *
                    (Number.isFinite(item.unitPrice) ? item.unitPrice : 0);
                  return (
                    <tr key={item.id}>
                      <td className="col-desc">
                        {item.description.trim() || (
                          <span className="sheet-placeholder">Line item description</span>
                        )}
                      </td>
                      <td className="col-qty mono-num">{item.quantity}</td>
                      <td className="col-rate mono-num">
                        {formatMoney(item.unitPrice, doc.currency)}
                      </td>
                      <td className="col-amount mono-num">
                        {formatMoney(lineAmount, doc.currency)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          <div className="sheet-summary-wrap">
            <div className="sheet-summary">
              <div className="summary-row">
                <span>Subtotal</span>
                <span className="mono-num">{formatMoney(totals.subtotal, doc.currency)}</span>
              </div>

              {totals.discountAmount > 0 && (
                <div className="summary-row">
                  <span>
                    Discount
                    {doc.discountType === 'percent' ? ` (${doc.discountValue}%)` : ''}
                  </span>
                  <span className="mono-num">
                    -{formatMoney(totals.discountAmount, doc.currency)}
                  </span>
                </div>
              )}

              {doc.taxRate > 0 && (
                <div className="summary-row">
                  <span>Tax ({doc.taxRate}%)</span>
                  <span className="mono-num">{formatMoney(totals.taxAmount, doc.currency)}</span>
                </div>
              )}

              <div className="summary-row summary-total">
                <span>{doc.docType === 'invoice' ? 'Total Due' : 'Estimated Total'}</span>
                <span className="mono-num">{formatMoney(totals.total, doc.currency)}</span>
              </div>
            </div>
          </div>

          {(doc.notes.trim() || doc.terms.trim()) && (
            <div className="sheet-footer-notes">
              {doc.notes.trim() && (
                <div>
                  <p className="sheet-section-label">Payment Notes</p>
                  <p className="sheet-note-text pre-line">{doc.notes}</p>
                </div>
              )}
              {doc.terms.trim() && (
                <div>
                  <p className="sheet-section-label">Terms</p>
                  <p className="sheet-note-text pre-line">{doc.terms}</p>
                </div>
              )}
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
