import { useEffect, useRef, useState } from 'react';
import type { InvoiceDocument } from '../types/invoice';
import { calculateTotals, formatMoney } from '../utils/currency';
import { CloseIcon, TrashIcon } from './Icons';

interface DraftsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  drafts: InvoiceDocument[];
  activeDocId: string;
  isLoading: boolean;
  errorMessage: string | null;
  onDismissError: () => void;
  onSelectDraft: (doc: InvoiceDocument) => void;
  onDeleteDraft: (id: string) => void;
  onClearAll: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onCreateBlank: () => void;
}

export function DraftsDrawer({
  isOpen,
  onClose,
  drafts,
  activeDocId,
  isLoading,
  errorMessage,
  onDismissError,
  onSelectDraft,
  onDeleteDraft,
  onClearAll,
  onExportJson,
  onImportJson,
  onCreateBlank,
}: DraftsDrawerProps) {
  const [query, setQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const normalizedQuery = query.trim().toLowerCase();
  const filteredDrafts = drafts.filter((d) => {
    if (!normalizedQuery) return true;
    return (
      d.invoiceNumber.toLowerCase().includes(normalizedQuery) ||
      d.toName.toLowerCase().includes(normalizedQuery) ||
      d.fromName.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <div
      className="drawer-backdrop no-print"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        <div className="drawer-header">
          <div>
            <h2 id="drawer-title">Saved Drafts</h2>
            <p className="drawer-subtitle">Stored locally in your browser</p>
          </div>
          <button
            type="button"
            className="btn btn-icon"
            onClick={onClose}
            aria-label="Close saved drafts drawer"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="drawer-actions-bar">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onExportJson}
            disabled={drafts.length === 0}
          >
            Export JSON
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            aria-label="Import drafts JSON file"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportJson(file);
                e.target.value = '';
              }
            }}
          />

          {drafts.length > 0 && (
            <button
              type="button"
              className="btn btn-ghost btn-sm btn-danger-text"
              onClick={onClearAll}
            >
              Clear All
            </button>
          )}
        </div>

        {errorMessage && (
          <div className="status-banner is-error drawer-error" role="alert">
            <span>{errorMessage}</span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onDismissError}
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="field drawer-search">
          <label htmlFor="draft-search">Search drafts</label>
          <input
            id="draft-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by number or client name"
          />
        </div>

        <div className="drawer-body">
          {isLoading ? (
            <div className="drawer-state" role="status">
              <p>Loading saved drafts from browser storage...</p>
            </div>
          ) : drafts.length === 0 ? (
            <div className="drawer-state">
              <p>
                No saved drafts yet. Fill in a document in the studio and click{' '}
                <strong>Save Draft</strong> to keep a copy here.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onCreateBlank();
                  onClose();
                }}
              >
                Start Blank Document
              </button>
            </div>
          ) : filteredDrafts.length === 0 ? (
            <div className="drawer-state">
              <p>No drafts match &ldquo;{query}&rdquo;.</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setQuery('')}
              >
                Clear Search
              </button>
            </div>
          ) : (
            <ul className="draft-list">
              {filteredDrafts.map((draft) => {
                const { total } = calculateTotals(draft);
                const isCurrent = draft.id === activeDocId;
                return (
                  <li
                    key={draft.id}
                    className={`draft-card ${isCurrent ? 'is-current' : ''}`}
                  >
                    <button
                      type="button"
                      className="draft-select-btn"
                      onClick={() => {
                        onSelectDraft(draft);
                        onClose();
                      }}
                    >
                      <div className="draft-card-top">
                        <span className="draft-number">
                          {draft.invoiceNumber || 'Untitled'}
                        </span>
                        <span className="draft-type-tag">
                          {draft.docType === 'invoice' ? 'Invoice' : 'Estimate'}
                        </span>
                      </div>
                      <p className="draft-client">
                        {draft.toName.trim() || 'No client specified'}
                      </p>
                      <div className="draft-card-bottom">
                        <span className="draft-amount tabular-nums">
                          {formatMoney(total, draft.currency)}
                        </span>
                        <span className="draft-date">
                          Updated {draft.updatedAt.slice(0, 10)}
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      className="btn btn-icon-sm btn-danger-subtle draft-delete-btn"
                      onClick={() => onDeleteDraft(draft.id)}
                      aria-label={`Delete draft ${draft.invoiceNumber || 'untitled'}`}
                      title="Delete draft"
                    >
                      <TrashIcon />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
