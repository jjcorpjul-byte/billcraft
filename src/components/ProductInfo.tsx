import { useState } from 'react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'storage',
    question: 'Where are my invoices and client details stored?',
    answer:
      'Everything stays in your own browser using localStorage. Billcraft has no backend database and never uploads your client names, rates, or payment notes to an external server.',
  },
  {
    id: 'pdf',
    question: 'How do I save an invoice as a PDF?',
    answer:
      'Click "Print / Save PDF" at the bottom of the editor, then select "Save as PDF" as the destination in your browser print dialog. The print stylesheet automatically hides all menus and form controls so only the A4 invoice sheet is exported.',
  },
  {
    id: 'backup',
    question: 'Can I move my saved drafts to another computer?',
    answer:
      'Yes. Open the Drafts drawer in the top bar and click "Export JSON" to download a backup file. On your other device, open Drafts and click "Import JSON" to restore your records.',
  },
];

export function ProductInfo() {
  const [openFaqId, setOpenFaqId] = useState<string | null>('storage');

  return (
    <>
      <section id="capabilities" className="info-section no-print">
        <div className="container capabilities-layout">
          <div className="capabilities-lead">
            <h2>Built for clean billing without account lock-in</h2>
            <p>
              Billcraft focuses on the three things independent freelancers actually need
              when sending a bill: accurate line-item math, clean paper formatting, and
              instant PDF output.
            </p>
          </div>

          <div className="capabilities-list">
            <div className="capability-row">
              <h3>Live A4 / Letter Print Sheet</h3>
              <p>
                Every edit updates the paper preview immediately. When you print or save
                to PDF, browser chrome and form inputs are stripped out automatically.
              </p>
            </div>
            <div className="capability-row">
              <h3>Multi-Currency &amp; Flexible Discounts</h3>
              <p>
                Switch between 8 currencies (USD, EUR, GBP, AUD, CAD, SGD, JPY, IDR)
                with locale-aware decimal formatting, percentage or fixed discounts, and
                custom tax rates.
              </p>
            </div>
            <div className="capability-row">
              <h3>Portable JSON Backups</h3>
              <p>
                Save drafts locally in your browser and export or import your entire
                invoice history as a standard JSON file whenever you switch devices.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="info-section faq-section no-print">
        <div className="container faq-layout">
          <div className="faq-header">
            <h2>Frequently Asked Questions</h2>
            <p>Practical details about storage, PDF export, and backups.</p>
          </div>

          <div className="faq-list">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className="faq-item">
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                  >
                    <span>{item.question}</span>
                    <span className="faq-symbol" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && (
                    <div id={`faq-panel-${item.id}`} className="faq-panel">
                      <p>{item.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
