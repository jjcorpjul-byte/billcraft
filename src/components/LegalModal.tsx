import { useEffect } from 'react';
import { CloseIcon } from './Icons';

export type LegalTopic = 'privacy' | 'terms' | null;

interface LegalModalProps {
  topic: LegalTopic;
  onClose: () => void;
}

export function LegalModal({ topic, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!topic) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [topic, onClose]);

  if (!topic) return null;

  const isPrivacy = topic === 'privacy';

  return (
    <div
      className="modal-backdrop no-print"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
      >
        <div className="modal-header">
          <h2 id="legal-modal-title">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Use'}
          </h2>
          <button
            type="button"
            className="btn btn-icon"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="modal-body">
          {isPrivacy ? (
            <>
              <p>
                Billcraft runs entirely in your web browser. Invoice details, client addresses,
                line items, and saved drafts are stored only in your browser&apos;s local
                storage and are never transmitted to an external server.
              </p>
              <p>
                Because data stays on your device, clearing your browser site data will remove
                saved drafts unless you export a JSON backup first.
              </p>
            </>
          ) : (
            <>
              <p>
                Billcraft is provided as a client-side document formatting tool. You are
                responsible for verifying tax rates, currency totals, and legal invoicing
                requirements for your jurisdiction before sending documents to clients.
              </p>
              <p>
                Generated PDFs and JSON backups are created locally on your device.
              </p>
            </>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
