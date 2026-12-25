import { EXPERIENCE, PROFILE, PROJECTS, RESEARCH, STACK_MATRIX } from '../data/portfolio';

export const QUICK_COMMANDS = ['whoami', 'projects', 'skills', 'contact', 'resume'] as const;

export type CommandKey = (typeof QUICK_COMMANDS)[number];

export interface CommandResult {
  command: string;
  output: string;
  href?: string;
  linkLabel?: string;
  isError?: boolean;
  cleared?: boolean;
}

export function normalizeCommand(raw: string): string {
  return (
    raw
      .trim()
      .replace(/^([>$/]\s*)+/, '')
      .toLowerCase()
      .split(/\s+/)[0] || ''
  );
}

export function runPortfolioCommand(raw: string): CommandResult {
  const cmd = normalizeCommand(raw);

  if (!cmd) {
    return { command: 'whoami', output: `${PROFILE.name} — B.Tech CSE, MSIT (8.82 CGPA) · ${PROFILE.location}` };
  }

  switch (cmd) {
    case 'whoami':
      return {
        command: 'whoami',
        output: `${PROFILE.name} — B.Tech CSE, MSIT (8.82 CGPA) · ${PROFILE.location}`,
      };
    case 'projects':
    case 'work':
      return {
        command: 'projects',
        output: PROJECTS.map((p) => `${p.index} ${p.title}`).join('  ·  '),
        href: '#work',
        linkLabel: 'Jump',
      };
    case 'skills':
    case 'stack': {
      const langs = STACK_MATRIX.find((s) => s.id === 'languages')?.items.join(', ') || '';
      const core = ['FastAPI', 'Next.js', 'PostgreSQL', 'Docker', 'Kubernetes'].join(', ');
      return {
        command: 'skills',
        output: `${langs}  ·  ${core}`,
        href: '#skills',
        linkLabel: 'Jump',
      };
    }
    case 'contact':
    case 'email':
      return {
        command: 'contact',
        output: `${PROFILE.email}  ·  ${PROFILE.phone}  ·  ${PROFILE.githubLabel}`,
        href: '#contact',
        linkLabel: 'Jump',
      };
    case 'resume':
    case 'cv':
      return {
        command: 'resume',
        output: `B.Tech CSE @ MSIT (2024–2028, 8.82)  ·  ${EXPERIENCE[0].role}, ${EXPERIENCE[0].organization}  ·  ${RESEARCH.conference} Awardee`,
        href: '#experience',
        linkLabel: 'Jump',
      };
    case 'experience':
      return {
        command: 'experience',
        output: EXPERIENCE.map((e) => `${e.role} @ ${e.organization}`).join('  ·  '),
        href: '#experience',
        linkLabel: 'Jump',
      };
    case 'research':
      return {
        command: 'research',
        output: `BlockAid Nexus (${RESEARCH.conference})  ·  ${RESEARCH.award}`,
        href: '#research',
        linkLabel: 'Jump',
      };
    case 'clear':
      return {
        command: 'clear',
        output: '',
        cleared: true,
      };
    case 'help':
      return {
        command: 'help',
        output: QUICK_COMMANDS.join('  ·  '),
      };
    default:
      return {
        command: cmd,
        output: `command not found: ${cmd}`,
        isError: true,
      };
  }
}
