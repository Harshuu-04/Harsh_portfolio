import { type FormEvent, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  type CommandResult,
  QUICK_COMMANDS,
  runPortfolioCommand,
} from '../utils/commandTerminal';

const INITIAL_RESULT: CommandResult = runPortfolioCommand('whoami');

export function CommandStrip() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<CommandResult>(INITIAL_RESULT);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const execute = (raw: string) => {
    const next = runPortfolioCommand(raw);
    if (next.cleared) {
      setResult(next);
      setInput('');
      return;
    }
    setResult(next);
    setInput('');
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    execute(input);
  };

  return (
    <div
      className="mt-10 border border-[var(--rule)] bg-[#050505]/92"
      data-testid="command-strip"
    >
      {/* Top interactive prompt row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-[var(--rule)]">
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 flex-1 min-w-0"
        >
          <button
            type="button"
            onClick={() => inputRef.current?.focus()}
            aria-label="Focus command input"
            className="font-meta-mono text-[13px] tracking-[0.04em] text-[#E5E7EB] shrink-0 select-none"
          >
            &gt;_
          </button>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="Portfolio command input"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            className="w-full bg-transparent text-[13px] font-meta-mono text-[#E5E7EB] caret-[#E5E7EB] focus:outline-none min-w-0"
            data-testid="command-input"
          />
        </form>

        <div
          role="group"
          aria-label="Quick commands"
          className="flex flex-wrap items-center gap-1.5 shrink-0"
        >
          {QUICK_COMMANDS.map((cmd) => {
            const active = !result.cleared && result.command === cmd;
            return (
              <button
                key={cmd}
                type="button"
                onClick={() => execute(cmd)}
                data-testid={`cmd-${cmd}`}
                className={`px-2.5 py-1 border text-[11px] font-meta-mono tracking-[0.02em] transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#E5E7EB] bg-[#E5E7EB] text-[#050505]'
                    : 'border-[var(--rule)] text-[#9CA3AF] hover:border-[var(--rule-strong)] hover:text-[#E5E7EB]'
                }`}
              >
                {cmd}
              </button>
            );
          })}
        </div>
      </div>

      {/* Single-line command output */}
      <div
        className="px-4 sm:px-5 py-3 min-h-[44px] flex flex-wrap items-center justify-between gap-3 text-[12.5px] font-meta-mono"
        aria-live="polite"
        data-testid="command-output"
      >
        {result.cleared ? (
          <span className="text-[#78808C]">&nbsp;</span>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 min-w-0">
              <span className="text-[#78808C] shrink-0">{result.command}</span>
              <span className="text-[#78808C] shrink-0">—</span>
              <span className={result.isError ? 'text-[#9CA3AF]' : 'text-[#D8DCE2]'}>
                {result.output}
              </span>
            </div>

            {result.href && result.linkLabel && (
              <a
                href={result.href}
                className="inline-flex items-center gap-1 text-[11px] text-[#E5E7EB] hover:text-white border-b border-transparent hover:border-[#E5E7EB] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{result.linkLabel}</span>
                <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
              </a>
            )}
          </>
        )}
      </div>
    </div>
  );
}
