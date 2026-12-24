import { useEffect, useState } from 'react';
import { CloseIcon, FolderIcon, MenuIcon, MoonIcon, SunIcon } from './Icons';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  draftCount: number;
  onOpenDrafts: () => void;
}

export function Header({
  theme,
  onToggleTheme,
  draftCount,
  onOpenDrafts,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className="site-header no-print">
      <div className="container header-inner">
        <a href="#studio" className="brand-mark">
          <span className="brand-name">Billcraft</span>
          <span className="brand-sub">Invoice Studio</span>
        </a>

        <nav className="desktop-nav" aria-label="Primary">
          <a href="#studio" className="nav-link">
            Studio
          </a>
          <a href="#capabilities" className="nav-link">
            How it works
          </a>
          <a href="#faq" className="nav-link">
            FAQ
          </a>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onOpenDrafts}
          >
            <FolderIcon />
            <span>Drafts ({draftCount})</span>
          </button>

          <button
            type="button"
            className="btn btn-icon"
            onClick={onToggleTheme}
            aria-pressed={theme === 'dark'}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>

          <button
            type="button"
            className="btn btn-icon mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation">
          <a
            href="#studio"
            className="mobile-nav-link"
            onClick={() => setMobileOpen(false)}
          >
            Studio
          </a>
          <a
            href="#capabilities"
            className="mobile-nav-link"
            onClick={() => setMobileOpen(false)}
          >
            How it works
          </a>
          <a
            href="#faq"
            className="mobile-nav-link"
            onClick={() => setMobileOpen(false)}
          >
            FAQ
          </a>
        </nav>
      )}
    </header>
  );
}
