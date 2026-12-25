import { useEffect, useRef, useState } from 'react';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { CV_CONFIG } from '../data/portfolio';

interface ResumeViewerModalProps {
  open: boolean;
  onClose: () => void;
}

function resolveAssetUrl(filePath: string): string | null {
  const trimmed = filePath.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) {
    const base = import.meta.env.BASE_URL || '/';
    return `${base}${trimmed.slice(1)}`;
  }
  return null;
}

function isPdfPath(filePath: string): boolean {
  return /\.pdf(?:[?#].*)?$/i.test(filePath.trim());
}

export function ResumeViewerModal({ open, onClose }: ResumeViewerModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>('loading');

  const resolvedUrl = resolveAssetUrl(CV_CONFIG.filePath);
  const isPdf = isPdfPath(CV_CONFIG.filePath);

  useEffect(() => {
    if (!open) return;
    if (!resolvedUrl) {
      setStatus('missing');
      return;
    }

    if (!isPdf) {
      setStatus('loading');
      return;
    }

    let cancelled = false;
    setStatus('loading');
    fetch(resolvedUrl, { method: 'HEAD' })
      .then((res) => {
        if (cancelled) return;
        const contentType = res.headers.get('content-type') || '';
        const isHtmlFallback = contentType.toLowerCase().includes('text/html');
        setStatus(res.ok && !isHtmlFallback ? 'ready' : 'missing');
      })
      .catch(() => {
        if (!cancelled) setStatus('missing');
      });

    return () => {
      cancelled = true;
    };
  }, [open, resolvedUrl, isPdf]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    const prevFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (
          document.activeElement === first ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          last.focus();
        }
      } else if (
        document.activeElement === last ||
        !dialogRef.current.contains(document.activeElement)
      ) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevFocused?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const expectedPublicPath = CV_CONFIG.filePath.startsWith('/')
    ? `public${CV_CONFIG.filePath}`
    : CV_CONFIG.filePath;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close resume viewer overlay"
        onClick={onClose}
        className="absolute inset-0 bg-black/80"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-viewer-title"
        className="relative z-10 w-full max-w-[900px] max-h-[90vh] bg-[#070708] border border-[var(--rule-strong)] flex flex-col overflow-hidden"
      >
        <div className="flex items-start sm:items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-[var(--rule)] shrink-0">
          <div className="min-w-0">
            <h2
              id="resume-viewer-title"
              className="text-xl sm:text-2xl font-normal text-[#E5E7EB] leading-snug"
            >
              {CV_CONFIG.title}
            </h2>
            <p className="mt-1 text-[12px] font-meta-mono text-[#9CA3AF]">
              {CV_CONFIG.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {resolvedUrl && status === 'ready' && (
              <a
                href={resolvedUrl}
                download={CV_CONFIG.downloadName}
                className="inline-flex items-center gap-1.5 h-9 px-3 bg-[#E5E7EB] text-[#050505] text-[12px] hover:bg-white transition-colors"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Download CV</span>
              </a>
            )}

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close resume viewer"
              className="inline-flex items-center gap-1.5 h-9 px-3 border border-[var(--rule-strong)] text-[12px] text-[#E5E7EB] hover:bg-[#E5E7EB] hover:text-[#050505] transition-colors"
            >
              <span>Close</span>
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          <div className="relative overflow-hidden border border-[var(--rule)] bg-[#050505] p-3 sm:p-4">
            {resolvedUrl && !isPdf && status !== 'missing' && (
              <img
                src={resolvedUrl}
                alt={CV_CONFIG.title}
                onLoad={() => setStatus('ready')}
                onError={() => setStatus('missing')}
                className={`w-full h-auto max-h-[66vh] object-contain mx-auto block ${
                  status === 'ready' ? 'opacity-100' : 'opacity-0 absolute pointer-events-none'
                }`}
              />
            )}

            {resolvedUrl && isPdf && status === 'ready' && (
              <iframe
                src={resolvedUrl}
                title={CV_CONFIG.title}
                className="w-full h-[66vh] border-0 bg-[#0A0A0C]"
              />
            )}

            {(status === 'loading' || status === 'missing' || !resolvedUrl) && (
              <div className="min-h-[300px] sm:min-h-[380px] border border-[var(--rule)] bg-[#070708] flex flex-col items-center justify-center text-center px-6 py-12">
                <FileText
                  className="w-8 h-8 text-[#9CA3AF] mb-5 stroke-[1.25]"
                  aria-hidden="true"
                />
                <p className="text-[11px] font-meta-mono tracking-[0.08em] uppercase text-[#78808C]">
                  Resume / CV Preview
                </p>
                <h3 className="mt-3 text-2xl sm:text-[1.75rem] font-normal text-[#E5E7EB] max-w-[32ch] leading-snug">
                  {CV_CONFIG.title}
                </h3>
                <p className="mt-2 italic text-[17px] text-[#9CA3AF]">
                  {CV_CONFIG.subtitle}
                </p>

                {status === 'missing' || !resolvedUrl ? (
                  <p className="mt-7 pt-5 border-t border-[var(--rule)] text-[12px] font-meta-mono text-[#78808C] max-w-[54ch] leading-relaxed">
                    CV file not added yet. Place your PDF or image at{' '}
                    <span className="text-[#D8DCE2]">{expectedPublicPath}</span>{' '}
                    to preview and download it here.
                  </p>
                ) : (
                  <p className="mt-6 text-[12px] font-meta-mono text-[#78808C]">
                    Loading CV…
                  </p>
                )}
              </div>
            )}
          </div>

          {resolvedUrl && status === 'ready' && (
            <div className="mt-4 flex flex-wrap items-center justify-end gap-5 text-[12.5px]">
              <a
                href={resolvedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#E5E7EB] hover:text-white border-b border-transparent hover:border-[#E5E7EB] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open original</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
