import { useEffect, useRef } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';

interface CaseStudyDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
}

function ArchitectureDiagram({ project }: { project: ProjectItem }) {
  const isFaultForge = project.id === 'faultforge';

  const nodeCoords: Record<string, { x: number; y: number }> = isFaultForge
    ? {
        api: { x: 104, y: 56 },
        worker: { x: 340, y: 56 },
        k8s: { x: 576, y: 56 },
        pg: { x: 104, y: 164 },
        ci: { x: 340, y: 164 },
        obs: { x: 576, y: 164 },
      }
    : {
        ui: { x: 104, y: 56 },
        auth: { x: 340, y: 56 },
        api: { x: 576, y: 56 },
        db: { x: 104, y: 164 },
        blob: { x: 340, y: 164 },
        mail: { x: 576, y: 164 },
      };

  const boxW = 156;
  const boxH = 56;

  return (
    <figure className="border border-[var(--rule)] bg-[#050505] p-4 sm:p-5">
      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 680 220"
          className="w-full min-w-[540px] h-auto block"
          role="img"
          aria-label={`System architecture schematic for ${project.title}`}
        >
          <defs>
            <marker
              id="arch-arrow"
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#D8DCE2" />
            </marker>
          </defs>

          <path
            d="M 0 56 H 680 M 0 164 H 680 M 104 0 V 220 M 340 0 V 220 M 576 0 V 220"
            stroke="rgba(229, 231, 235, 0.08)"
            strokeWidth="1"
            fill="none"
          />

          {project.architectureEdges.map(([fromId, toId]) => {
            const a = nodeCoords[fromId];
            const b = nodeCoords[toId];
            if (!a || !b) return null;

            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy) || 1;
            const padStart = Math.abs(dx) > Math.abs(dy) ? 78 : 28;
            const padEnd = Math.abs(dx) > Math.abs(dy) ? 82 : 32;
            const x1 = a.x + (dx / dist) * padStart;
            const y1 = a.y + (dy / dist) * padStart;
            const x2 = b.x - (dx / dist) * padEnd;
            const y2 = b.y - (dy / dist) * padEnd;

            return (
              <line
                key={`${fromId}-${toId}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#D8DCE2"
                strokeWidth="1.2"
                strokeOpacity="0.72"
                markerEnd="url(#arch-arrow)"
              />
            );
          })}

          {project.architectureStages.map((stage) => {
            const pt = nodeCoords[stage.id];
            if (!pt) return null;
            const isCore = stage.layer === 'core';

            return (
              <g key={stage.id} transform={`translate(${pt.x - boxW / 2}, ${pt.y - boxH / 2})`}>
                <rect
                  width={boxW}
                  height={boxH}
                  fill={isCore ? '#101114' : '#08080A'}
                  stroke={isCore ? '#E5E7EB' : 'rgba(229, 231, 235, 0.34)'}
                  strokeWidth={isCore ? '1.3' : '1'}
                />
                <text
                  x={boxW / 2}
                  y={23}
                  textAnchor="middle"
                  fill="#E5E7EB"
                  fontSize="12"
                  fontFamily="Times New Roman, Times, Georgia, serif"
                  fontWeight="700"
                >
                  {stage.label}
                </text>
                <text
                  x={boxW / 2}
                  y={40}
                  textAnchor="middle"
                  fill="#9CA3AF"
                  fontSize="9.5"
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                >
                  {stage.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="mt-3 pt-3 border-t border-[var(--rule)] text-[12px] text-[#9CA3AF]">
        {project.architectureCaption}
      </figcaption>
    </figure>
  );
}

export function CaseStudyDrawer({ project, onClose }: CaseStudyDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!project) return;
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
        if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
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
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="presentation">
      <button
        type="button"
        aria-label="Close case study drawer"
        onClick={onClose}
        className="absolute inset-0 bg-black/75"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-study-title"
        className="relative z-10 w-full max-w-[740px] h-full bg-[#070708] border-l border-[var(--rule-strong)] flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 sm:px-8 h-16 border-b border-[var(--rule)] shrink-0">
          <div className="flex items-center gap-2.5 text-[12px] font-meta-mono text-[#9CA3AF]">
            <span className="text-[#E5E7EB]">{project.index}.</span>
            <span>Case Study</span>
            <span>·</span>
            <span>{project.year}</span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex items-center gap-1.5 h-9 px-3 border border-[var(--rule-strong)] text-[12px] text-[#E5E7EB] hover:bg-[#E5E7EB] hover:text-[#050505] transition-colors"
          >
            <span>Close</span>
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-8 space-y-10">
          <div>
            <h2
              id="case-study-title"
              className="text-[clamp(2.2rem,4vw,3.2rem)] font-normal leading-[1.04] text-[#E5E7EB]"
            >
              {project.title}
            </h2>
            <p className="mt-2 italic text-xl text-[#9CA3AF]">{project.subtitle}</p>
            <p className="mt-5 text-[16px] leading-[1.68] text-[#D8DCE2]">{project.summary}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {project.metrics.map((metric) => (
              <div
                key={metric.label}
                className="border border-[var(--rule)] bg-[#050505] px-3.5 py-3"
              >
                <div className="text-[11px] text-[#9CA3AF]">{metric.label}</div>
                <div className="mt-1 text-base font-meta-mono text-[#E5E7EB]">{metric.value}</div>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h3 className="text-sm text-[#9CA3AF] tracking-[0.04em]">System Architecture</h3>
            <ArchitectureDiagram project={project} />
          </div>

          <div className="space-y-4">
            <h3 className="text-sm text-[#9CA3AF] tracking-[0.04em]">Engineering Highlights</h3>
            <div className="divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
              {project.highlights.map((item, idx) => (
                <div key={item.title} className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-5">
                  <div className="sm:col-span-4 flex items-baseline gap-2.5">
                    <span className="text-[11px] font-meta-mono text-[#9CA3AF]">0{idx + 1}</span>
                    <h4 className="text-[15px] font-normal text-[#E5E7EB]">{item.title}</h4>
                  </div>
                  <p className="sm:col-span-8 text-[14.5px] leading-[1.65] text-[#9CA3AF]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm text-[#9CA3AF] tracking-[0.04em]">Stack</h3>
            <p className="text-[13px] font-meta-mono text-[#D8DCE2] leading-relaxed">
              {project.stack.join('  ·  ')}
            </p>
          </div>

          {project.repoUrl && (
            <div className="pt-4 border-t border-[var(--rule)] flex items-center justify-between gap-4">
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E5E7EB] text-[#050505] text-[13px] hover:bg-white transition-colors"
              >
                <span>GitHub Profile</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onClose}
                className="text-[13px] text-[#9CA3AF] hover:text-[#E5E7EB] transition-colors"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
