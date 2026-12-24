import { useEffect, useState } from 'react';
import { DraftsDrawer } from './components/DraftsDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { InvoiceEditor } from './components/InvoiceEditor';
import { InvoicePreview } from './components/InvoicePreview';
import { LegalModal, type LegalTopic } from './components/LegalModal';
import { ProductInfo } from './components/ProductInfo';
import type { InvoiceDocument } from './types/invoice';
import { createBlankDocument, createSampleDocument } from './utils/defaults';
import {
  clearAllDraftsFromStorage,
  deleteDraftFromStorage,
  exportDraftsAsJson,
  loadDrafts,
  parseImportedDrafts,
  replaceAllDraftsInStorage,
  saveDraftToStorage,
} from './utils/storage';

type ThemeMode = 'light' | 'dark';
type MobilePane = 'edit' | 'preview';

const THEME_STORAGE_KEY = 'billcraft_theme_v1';

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage read errors and default to light
  }
  return 'light';
}

export function App() {
  const [initialStorage] = useState(() => loadDrafts());
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [doc, setDoc] = useState<InvoiceDocument>(() => createBlankDocument());
  const [drafts, setDrafts] = useState<InvoiceDocument[]>(initialStorage.drafts);
  const [draftsLoading, setDraftsLoading] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(initialStorage.error);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [legalTopic, setLegalTopic] = useState<LegalTopic>(null);
  const [mobilePane, setMobilePane] = useState<MobilePane>('edit');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  function handleSaveDraft() {
    if (!doc.invoiceNumber.trim()) {
      setStatusMessage({
        type: 'error',
        text: 'Enter a document number before saving this draft.',
      });
      return;
    }

    const result = saveDraftToStorage(doc);
    if (result.error) {
      setStatusMessage({ type: 'error', text: result.error });
      return;
    }

    setDrafts(result.drafts);
    setStatusMessage({
      type: 'success',
      text: `Saved "${doc.invoiceNumber.trim()}" to browser drafts.`,
    });
  }

  function handlePrint() {
    setStatusMessage(null);
    window.print();
  }

  function handleLoadSample() {
    setDoc(createSampleDocument());
    setStatusMessage({
      type: 'success',
      text: 'Loaded sample invoice data. Replace example details with your own before sending.',
    });
  }

  function handleResetBlank() {
    setDoc(createBlankDocument());
    setStatusMessage({
      type: 'success',
      text: 'Started a blank document.',
    });
  }

  function handleDeleteDraft(id: string) {
    const result = deleteDraftFromStorage(id);
    setDrafts(result.drafts);
    setStorageError(result.error);
  }

  function handleClearAll() {
    const result = clearAllDraftsFromStorage();
    setDrafts(result.drafts);
    setStorageError(result.error);
  }

  async function handleImportJson(file: File) {
    setDraftsLoading(true);
    setStorageError(null);
    try {
      const text = await file.text();
      const parsed = parseImportedDrafts(text);
      if (parsed.error) {
        setStorageError(parsed.error);
        setDraftsLoading(false);
        return;
      }

      const existingIds = new Set(drafts.map((d) => d.id));
      const merged = [
        ...parsed.drafts,
        ...drafts.filter((d) => !existingIds.has(d.id) && !parsed.drafts.some((p) => p.id === d.id)),
      ];
      const saved = replaceAllDraftsInStorage(merged);
      setDrafts(saved.drafts);
      setStorageError(saved.error);
    } catch {
      setStorageError('Unable to read the selected file.');
    } finally {
      setDraftsLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        draftCount={drafts.length}
        onOpenDrafts={() => setDrawerOpen(true)}
      />

      <main>
        <section id="studio" className="studio-section">
          <div className="container">
            <div className="studio-intro no-print">
              <h1>Create and print client invoices in seconds</h1>
              <p className="studio-lead">
                Edit your document on the left, review the print-ready A4 sheet on the
                right, and export as PDF with zero sign-up.
              </p>
            </div>

            <div className="mobile-pane-tabs no-print" role="tablist" aria-label="Workspace view">
              <button
                type="button"
                role="tab"
                aria-selected={mobilePane === 'edit'}
                className={`pane-tab ${mobilePane === 'edit' ? 'is-active' : ''}`}
                onClick={() => setMobilePane('edit')}
              >
                Editor
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobilePane === 'preview'}
                className={`pane-tab ${mobilePane === 'preview' ? 'is-active' : ''}`}
                onClick={() => setMobilePane('preview')}
              >
                Print Preview
              </button>
            </div>

            <div className="studio-grid">
              <div className={`studio-col-editor ${mobilePane === 'edit' ? 'is-visible' : 'is-hidden-mobile'}`}>
                <InvoiceEditor
                  doc={doc}
                  onChange={(next) => {
                    setDoc(next);
                    if (statusMessage) setStatusMessage(null);
                  }}
                  onSaveDraft={handleSaveDraft}
                  onPrint={handlePrint}
                  onLoadSample={handleLoadSample}
                  onResetBlank={handleResetBlank}
                  statusMessage={statusMessage}
                />
              </div>

              <div className={`studio-col-preview ${mobilePane === 'preview' ? 'is-visible' : 'is-hidden-mobile'}`}>
                <InvoicePreview doc={doc} />
              </div>
            </div>
          </div>
        </section>

        <ProductInfo />
      </main>

      <Footer onOpenLegal={(topic) => setLegalTopic(topic)} />

      <DraftsDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        drafts={drafts}
        activeDocId={doc.id}
        isLoading={draftsLoading}
        errorMessage={storageError}
        onDismissError={() => setStorageError(null)}
        onSelectDraft={(selected) => {
          setDoc(selected);
          setStatusMessage({
            type: 'success',
            text: `Loaded draft "${selected.invoiceNumber}".`,
          });
        }}
        onDeleteDraft={handleDeleteDraft}
        onClearAll={handleClearAll}
        onExportJson={() => exportDraftsAsJson(drafts)}
        onImportJson={handleImportJson}
        onCreateBlank={handleResetBlank}
      />

      <LegalModal topic={legalTopic} onClose={() => setLegalTopic(null)} />
    </div>
  );
}

export default App;
