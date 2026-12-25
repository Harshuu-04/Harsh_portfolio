import { Check, ExternalLink, FileText } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

interface FooterSectionProps {
  copiedKey: string | null;
  onCopy: (value: string, key: string) => void;
  onOpenCv: () => void;
}

export function FooterSection({ copiedKey, onCopy, onOpenCv }: FooterSectionProps) {
  const emailCopied = copiedKey === 'footer-email';
  const phoneCopied = copiedKey === 'footer-phone';

  return (
    <footer id="contact" className="relative bg-transparent">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 pt-20 lg:pt-28 pb-14">
        <h2 className="text-[clamp(2.6rem,5.8vw,4.9rem)] font-normal leading-[1.0] tracking-[-0.02em] text-[#E5E7EB]">
          Contact
        </h2>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16">
          <div className="flex flex-col items-start gap-2.5">
            <span className="text-[12px] font-meta-mono tracking-[0.04em] text-[#9CA3AF]">
              Email
            </span>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={() => onCopy(PROFILE.email, 'footer-email')}
                title="Click to copy email"
                className="text-left text-[clamp(1.35rem,2.5vw,2.05rem)] font-normal leading-tight text-[#E5E7EB] hover:text-white hover:[text-shadow:0_0_20px_rgba(229,231,235,0.28)] border-b border-transparent hover:border-[#E5E7EB] pb-1 transition-all break-all sm:break-normal"
              >
                {PROFILE.email}
              </button>
              <span aria-live="polite" className="inline-flex items-center min-w-[60px]">
                {emailCopied && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-meta-mono tracking-[0.06em] text-[#D8DCE2]">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </span>
                )}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-start gap-2.5">
            <span className="text-[12px] font-meta-mono tracking-[0.04em] text-[#9CA3AF]">
              Phone
            </span>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={() => onCopy(PROFILE.phone, 'footer-phone')}
                title="Click to copy phone number"
                className="text-left text-[clamp(1.35rem,2.5vw,2.05rem)] font-normal leading-tight tabular-nums-classic text-[#E5E7EB] hover:text-white hover:[text-shadow:0_0_20px_rgba(229,231,235,0.28)] border-b border-transparent hover:border-[#E5E7EB] pb-1 transition-all"
              >
                {PROFILE.phone}
              </button>
              <span aria-live="polite" className="inline-flex items-center min-w-[60px]">
                {phoneCopied && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-meta-mono tracking-[0.06em] text-[#D8DCE2]">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </span>
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[var(--rule)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-[#9CA3AF]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-[#E5E7EB]">{PROFILE.monogram}</span>
            <span>·</span>
            <span>{PROFILE.location}</span>
            <span>·</span>
            <span>{new Date().getFullYear()}</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onOpenCv}
              className="inline-flex items-center gap-1.5 text-[#E5E7EB] hover:text-white transition-colors"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>CV</span>
            </button>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#E5E7EB] hover:text-white transition-colors"
            >
              <span>{PROFILE.githubLabel}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#E5E7EB] hover:text-white transition-colors"
            >
              <span>LinkedIn</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
