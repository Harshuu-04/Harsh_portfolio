import { ArrowDownRight, Check, Copy, ExternalLink, FileText } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { CommandStrip } from './CommandStrip';
import { HeroSkillBlocks } from './HeroSkillBlocks';

interface HeroSectionProps {
  copiedKey: string | null;
  onCopy: (value: string, key: string) => void;
  onOpenCv: () => void;
}

export function HeroSection({ copiedKey, onCopy, onOpenCv }: HeroSectionProps) {
  const emailCopied = copiedKey === 'hero-email';

  return (
    <section id="top" className="relative border-b border-[var(--rule)]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 pt-12 pb-12 lg:pt-14 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Typography Column */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <h1 className="text-[clamp(2.85rem,5.2vw,4.75rem)] font-normal leading-[1.04] tracking-[-0.02em] text-[#E5E7EB] max-w-[15ch]">
              {PROFILE.headline}
            </h1>

            <p className="mt-7 text-[17px] leading-[1.68] text-[#9CA3AF] max-w-[46ch]">
              {PROFILE.subheadline}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a
                href="#work"
                className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#E5E7EB] text-[#050505] text-[14px] hover:bg-white transition-colors whitespace-nowrap shrink-0"
              >
                <span>View Projects</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px]">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#D8DCE2] hover:text-white border-b border-transparent hover:border-[#E5E7EB] pb-0.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>GitHub</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>

                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#D8DCE2] hover:text-white border-b border-transparent hover:border-[#E5E7EB] pb-0.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={onOpenCv}
                  className="inline-flex items-center gap-1.5 text-[#D8DCE2] hover:text-white border-b border-transparent hover:border-[#E5E7EB] pb-0.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CV</span>
                </button>

                <button
                  type="button"
                  onClick={() => onCopy(PROFILE.email, 'hero-email')}
                  className="inline-flex items-center gap-1.5 text-[#D8DCE2] hover:text-white border-b border-transparent hover:border-[#E5E7EB] pb-0.5 transition-colors whitespace-nowrap shrink-0"
                >
                  {emailCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="font-meta-mono text-[11px] tracking-[0.06em]">COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right Interactive 3D Skill Blocks */}
          <div className="lg:col-span-6 w-full">
            <HeroSkillBlocks />
          </div>
        </div>

        {/* Minimal Interactive Command Strip */}
        <CommandStrip />
      </div>
    </section>
  );
}
