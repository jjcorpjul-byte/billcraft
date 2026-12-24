import type { LegalTopic } from './LegalModal';

interface FooterProps {
  onOpenLegal: (topic: Exclude<LegalTopic, null>) => void;
}

export function Footer({ onOpenLegal }: FooterProps) {
  return (
    <footer className="site-footer no-print">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="brand-name">Billcraft</span>
          <p className="footer-note">
            Client-side invoice and estimate studio. No server storage, no sign-up.
          </p>
        </div>

        <div className="footer-links">
          <a href="#studio">Studio</a>
          <a href="#capabilities">How it works</a>
          <a href="#faq">FAQ</a>
          <button
            type="button"
            className="footer-link-btn"
            onClick={() => onOpenLegal('privacy')}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            className="footer-link-btn"
            onClick={() => onOpenLegal('terms')}
          >
            Terms of Use
          </button>
        </div>
      </div>
    </footer>
  );
}
