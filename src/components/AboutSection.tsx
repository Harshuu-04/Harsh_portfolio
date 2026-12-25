import { ABOUT } from '../data/portfolio';

export function AboutSection() {
  return (
    <section id="about" className="relative border-b border-[var(--rule)]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-24 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-[clamp(2.2rem,3.6vw,3.1rem)] font-normal leading-[1.06] tracking-[-0.015em] text-[#E5E7EB]">
              About
            </h2>
            <p className="mt-3 text-[12px] font-meta-mono text-[#78808C] tracking-[0.04em]">
              {ABOUT.eyebrow}
            </p>
          </div>

          <div className="lg:col-span-8 space-y-8 bg-[#050505]/45 px-2 sm:px-4 -mx-2 sm:-mx-4 py-1">
            <p className="text-[clamp(1.35rem,2.1vw,1.7rem)] font-normal leading-[1.38] text-[#E5E7EB]">
              {ABOUT.lead}
            </p>

            <div className="space-y-5 max-w-[65ch]">
              {ABOUT.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-[15.5px] leading-[1.72] text-[#D8DCE2]"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <dl className="pt-8 border-t border-[var(--rule)] grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {ABOUT.details.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <dt className="text-[11px] font-meta-mono text-[#9CA3AF] tracking-[0.04em]">
                    {item.label}
                  </dt>
                  <dd className="text-[15.5px] text-[#E5E7EB] leading-snug">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
