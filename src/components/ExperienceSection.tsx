import { EXPERIENCE } from '../data/portfolio';

export function ExperienceSection() {
  return (
    <section id="experience" className="relative border-b border-[var(--rule)]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-24 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-[clamp(2.2rem,3.6vw,3.1rem)] font-normal leading-[1.06] tracking-[-0.015em] text-[#E5E7EB]">
              Experience &amp; Leadership
            </h2>
          </div>

          <div className="lg:col-span-8 divide-y divide-[var(--rule)] border-t border-b border-[var(--rule)]">
            {EXPERIENCE.map((item, idx) => (
              <article
                key={item.id}
                className="py-8 lg:py-10 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 bg-[#050505]/45 px-2 sm:px-4 -mx-2 sm:-mx-4"
              >
                <div className="sm:col-span-4 flex flex-col gap-1">
                  <span className="text-[11px] font-meta-mono text-[#78808C]">
                    0{idx + 1}.
                  </span>
                  <span className="text-[12.5px] font-meta-mono text-[#9CA3AF]">
                    {item.period}
                  </span>
                </div>

                <div className="sm:col-span-8">
                  <h3 className="text-xl font-normal text-[#E5E7EB]">{item.role}</h3>
                  <p className="mt-0.5 italic text-[18px] text-[#9CA3AF]">
                    {item.organization}
                  </p>

                  <ul className="mt-4 space-y-2.5">
                    {item.points.map((point) => (
                      <li
                        key={point}
                        className="text-[15px] leading-[1.66] text-[#D8DCE2] pl-4 relative before:content-['—'] before:absolute before:left-0 before:text-[#78808C]"
                      >
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
