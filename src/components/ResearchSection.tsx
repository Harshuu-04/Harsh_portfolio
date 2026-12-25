import { RESEARCH } from '../data/portfolio';

export function ResearchSection() {
  return (
    <section id="research" className="relative border-b border-[var(--rule)]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-24 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-[clamp(2.2rem,3.6vw,3.1rem)] font-normal leading-[1.06] tracking-[-0.015em] text-[#E5E7EB]">
              Research
            </h2>
            <p className="mt-3 text-[12px] font-meta-mono text-[#78808C] tracking-[0.04em]">
              Publication · {RESEARCH.conference}
            </p>
          </div>

          <div className="lg:col-span-8 space-y-8 bg-[#050505]/45 border-t border-b border-[var(--rule)] px-2 sm:px-4 -mx-2 sm:-mx-4 py-8 lg:py-10">
            <div>
              <h3 className="text-[clamp(1.7rem,2.5vw,2.2rem)] font-normal leading-[1.18] text-[#E5E7EB]">
                {RESEARCH.title}
              </h3>

              <p className="mt-5 text-[15.5px] leading-[1.7] text-[#D8DCE2] max-w-[62ch]">
                {RESEARCH.description}
              </p>
            </div>

            <div className="border border-[var(--rule-strong)] bg-[#050505]/85 p-5 sm:p-6">
              <p className="text-[11px] font-meta-mono text-[#9CA3AF] mb-1.5 tracking-[0.04em]">
                Award · {RESEARCH.awardContext}
              </p>
              <p className="text-[16.5px] text-[#E5E7EB]">
                Received the <span className="italic">{RESEARCH.award}</span> at{' '}
                {RESEARCH.awardContext}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
