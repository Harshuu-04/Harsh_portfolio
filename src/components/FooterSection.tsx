import { Check, Copy, ExternalLink } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

interface FooterSectionProps {
  copiedKey: string | null;
  onCopy: (value: string, key: string) => void;
}

export function FooterSection({ copiedKey, onCopy }: FooterSectionProps) {
  const emailCopied = copiedKey === 'footer-email';
  const phoneCopied = copiedKey === 'footer-phone';

  return (
    <footer id="contact" className="relative bg-transparent">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 pt-20 lg:pt-28 pb-14">
        <h2 className="text-[clamp(2.6rem,5.8vw,4.9rem)] font-normal leading-[1.0] tracking-[-0.02em] text-[#E5E7EB]">
          Contact
        </h2>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 border-t border-l border-[var(--rule)]">
          <div className="border-r border-b border-[var(--rule)] p-6 sm:p-8 bg-[#050505]/85 flex flex-col justify-between gap-5">
            <span className="text-[12px] text-[#9CA3AF]">Email</span>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <a
                href={`mailto:${PROFILE.email}`}
                className="text-lg text-[#E5E7EB] hover:text-white transition-colors break-all"
              >
                {PROFILE.email}
              </a>
              <button
                type="button"
                onClick={() => onCopy(PROFILE.email, 'footer-email')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 border text-[11px] font-meta-mono tracking-[0.06em] whitespace-nowrap shrink-0 transition-colors ${
                  emailCopied
                    ? 'border-[#E5E7EB] bg-[#E5E7EB] text-[#050505]'
                    : 'border-[var(--rule-strong)] text-[#E5E7EB] hover:bg-[#E5E7EB] hover:text-[#050505]'
                }`}
              >
                {emailCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>COPIED</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>COPY</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="border-r border-b border-[var(--rule)] p-6 sm:p-8 bg-[#050505]/85 flex flex-col justify-between gap-5">
            <span className="text-[12px] text-[#9CA3AF]">Phone</span>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <a
                href={PROFILE.phoneHref}
                className="text-lg tabular-nums-classic text-[#E5E7EB] hover:text-white transition-colors"
              >
                {PROFILE.phone}
              </a>
              <button
                type="button"
                onClick={() => onCopy(PROFILE.phone, 'footer-phone')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 border text-[11px] font-meta-mono tracking-[0.06em] whitespace-nowrap shrink-0 transition-colors ${
                  phoneCopied
                    ? 'border-[#E5E7EB] bg-[#E5E7EB] text-[#050505]'
                    : 'border-[var(--rule-strong)] text-[#E5E7EB] hover:bg-[#E5E7EB] hover:text-[#050505]'
                }`}
              >
                {phoneCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>COPIED</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>COPY</span>
                  </>
                )}
              </button>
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

          <div className="flex items-center gap-6">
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
