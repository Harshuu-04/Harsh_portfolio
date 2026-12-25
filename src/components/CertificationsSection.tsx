import { ArrowUpRight } from 'lucide-react';
import { CERTIFICATES, type CertificationItem } from '../data/portfolio';

interface CertificationsSectionProps {
  onSelectCertificate: (certificate: CertificationItem) => void;
}

export function CertificationsSection({
  onSelectCertificate,
}: CertificationsSectionProps) {
  return (
    <section id="certifications" className="relative border-b border-[var(--rule)]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-24 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-[clamp(2.2rem,3.6vw,3.1rem)] font-normal leading-[1.06] tracking-[-0.015em] text-[#E5E7EB]">
              Certifications
            </h2>
          </div>

          <div className="lg:col-span-8 divide-y divide-[var(--rule)] border-t border-b border-[var(--rule)]">
            {CERTIFICATES.map((cert, idx) => (
              <article
                key={cert.id}
                className="py-8 lg:py-10 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-start bg-[#050505]/45 px-2 sm:px-4 -mx-2 sm:-mx-4"
              >
                <div className="sm:col-span-2">
                  <span className="text-[11px] font-meta-mono text-[#78808C]">
                    0{idx + 1}.
                  </span>
                </div>

                <div className="sm:col-span-7">
                  <h3 className="text-xl font-normal text-[#E5E7EB] leading-snug">
                    {cert.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] font-meta-mono text-[#9CA3AF]">
                    {cert.date ? `${cert.issuer} · ${cert.date}` : cert.issuer}
                  </p>
                  <p className="mt-3 text-[15px] leading-[1.66] text-[#D8DCE2]">
                    {cert.detail}
                  </p>
                </div>

                <div className="sm:col-span-3 flex sm:justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectCertificate(cert)}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 border border-[var(--rule-strong)] text-[12.5px] text-[#E5E7EB] hover:bg-[#E5E7EB] hover:text-[#050505] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>View Certificate</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
