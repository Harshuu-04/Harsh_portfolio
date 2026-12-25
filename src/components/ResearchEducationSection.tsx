import { CERTIFICATIONS, EDUCATION, RESEARCH } from '../data/portfolio';

export function ResearchEducationSection() {
  return (
    <section id="research" className="relative border-b border-[var(--rule)]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-24 lg:py-32">
        <div className="pb-10 border-b border-[var(--rule)]">
          <h2 className="text-[clamp(2.2rem,3.8vw,3.25rem)] font-normal leading-[1.06] tracking-[-0.015em] text-[#E5E7EB]">
            Research &amp; Credentials
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-0 pt-12">
          {/* Column 1: Research Publication & Award */}
          <div className="lg:col-span-6 lg:pr-12 lg:border-r lg:border-[var(--rule)] flex flex-col justify-between gap-8">
            <div>
              <p className="text-[12px] font-meta-mono text-[#9CA3AF] mb-4">
                Research Publication · {RESEARCH.conference}
              </p>

              <h3 className="text-[clamp(1.75rem,2.6vw,2.3rem)] font-normal leading-[1.15] text-[#E5E7EB]">
                {RESEARCH.title}
              </h3>

              <p className="mt-5 text-[15.5px] leading-[1.68] text-[#D8DCE2] max-w-[54ch]">
                {RESEARCH.description}
              </p>
            </div>

            <div className="border border-[var(--rule-strong)] bg-[#050505]/85 p-5">
              <p className="text-[11px] font-meta-mono text-[#9CA3AF] mb-1.5">
                Award · {RESEARCH.awardContext}
              </p>
              <p className="text-[16px] text-[#E5E7EB]">
                Received the <span className="italic">{RESEARCH.award}</span> at{' '}
                {RESEARCH.awardContext}.
              </p>
            </div>
          </div>

          {/* Column 2: Certifications & Education */}
          <div className="lg:col-span-6 lg:pl-12 space-y-12">
            <div>
              <p className="text-[12px] font-meta-mono text-[#9CA3AF] mb-4">Certifications</p>
              <div className="divide-y divide-[var(--rule)] border-t border-b border-[var(--rule)]">
                {CERTIFICATIONS.map((cert) => (
                  <div key={cert.title} className="py-5">
                    <h3 className="text-[17px] font-normal text-[#E5E7EB]">{cert.title}</h3>
                    <p className="mt-1 text-[12px] font-meta-mono text-[#9CA3AF]">{cert.issuer}</p>
                    <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#D8DCE2]">
                      {cert.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[12px] font-meta-mono text-[#9CA3AF] mb-4">Education</p>
              <div className="divide-y divide-[var(--rule)] border-t border-b border-[var(--rule)]">
                {EDUCATION.map((edu) => (
                  <div key={edu.institution} className="py-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-[17px] font-normal text-[#E5E7EB]">{edu.institution}</h3>
                      <span className="text-[12px] font-meta-mono text-[#9CA3AF] whitespace-nowrap">
                        {edu.period}
                      </span>
                    </div>
                    <p className="mt-1 text-[15px] italic text-[#9CA3AF]">{edu.degree}</p>
                    <p className="mt-2 text-[13px] font-meta-mono text-[#E5E7EB]">{edu.score}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
