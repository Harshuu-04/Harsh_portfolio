import { ArrowUpRight } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';

interface WorkSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

export function WorkSection({ onSelectProject }: WorkSectionProps) {
  return (
    <section id="work" className="relative border-b border-[var(--rule)]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-24 lg:py-32">
        <div className="pb-10 border-b border-[var(--rule)]">
          <h2 className="text-[clamp(2rem,3.6vw,3rem)] font-normal leading-[1.06] tracking-[0.06em] text-[#E5E7EB]">
            PROJECTS <span className="text-[#78808C]">//</span> ARCHIVE
          </h2>
        </div>

        <div className="divide-y divide-[var(--rule)] border-b border-[var(--rule)]">
          {PROJECTS.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project)}
              className="group w-full text-left py-10 lg:py-12 px-2 sm:px-4 bg-transparent hover:bg-[#0D0E10]/80 transition-colors"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-baseline">
                <div className="lg:col-span-2 flex lg:flex-col items-baseline gap-3 lg:gap-1">
                  <span className="text-sm font-meta-mono text-[#E5E7EB]">
                    {project.index}.
                  </span>
                  <span className="text-xs font-meta-mono text-[#78808C]">
                    {project.year}
                  </span>
                </div>

                <div className="lg:col-span-8">
                  <h3 className="text-[clamp(1.9rem,3vw,2.65rem)] font-normal leading-[1.08] text-[#E5E7EB] group-hover:text-white transition-colors">
                    {project.title}
                  </h3>
                  <p className="mt-3 text-[16px] leading-[1.6] text-[#9CA3AF] max-w-[60ch]">
                    {project.shortSummary}
                  </p>
                  <p className="mt-5 text-[12px] font-meta-mono text-[#78808C] leading-relaxed">
                    {project.stack.join(' · ')}
                  </p>
                </div>

                <div className="lg:col-span-2 flex lg:justify-end items-center pt-1">
                  <span className="inline-flex items-center gap-1.5 text-[13px] text-[#D8DCE2] group-hover:text-white transition-colors whitespace-nowrap">
                    <span>Case Study</span>
                    <ArrowUpRight
                      className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
