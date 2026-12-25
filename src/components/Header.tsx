import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_LINKS, PROFILE } from '../data/portfolio';

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--rule)] bg-[#050505]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="text-base tracking-[0.14em] text-[#E5E7EB] whitespace-nowrap shrink-0 hover:text-white transition-colors"
        >
          {PROFILE.monogram}
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[14px] text-[#9CA3AF] hover:text-[#E5E7EB] transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center shrink-0">
          <a
            href={`mailto:${PROFILE.email}`}
            className="hidden md:inline-flex items-center h-9 px-4 border border-[var(--rule-strong)] text-[13px] text-[#E5E7EB] hover:bg-[#E5E7EB] hover:text-[#050505] transition-colors whitespace-nowrap shrink-0"
          >
            Email
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 border border-[var(--rule-strong)] text-[#E5E7EB] hover:bg-[#0D0E10] transition-colors"
          >
            {mobileOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[var(--rule)] bg-[#050505] px-5 py-3 flex flex-col divide-y divide-[var(--rule)]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="py-3 text-[15px] text-[#E5E7EB] hover:text-white transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
