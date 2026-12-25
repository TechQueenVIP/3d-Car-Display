import { ArrowUpRight } from 'lucide-react';
import { useConfigurator } from '../store/useConfigurator';

export function ApexMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <path
        d="M3.5 32.5 L18.4 7.2 H22.3 L37.2 32.5 H30.2 L26.7 26.1 H14 L10.5 32.5 Z M17.2 20.6 H23.5 L20.35 15.1 Z"
        fill="currentColor"
      />
      <circle cx="34.2" cy="7.2" r="3.5" fill="var(--accent)" />
    </svg>
  );
}

export function Header() {
  const openInquiry = useConfigurator((state) => state.openInquiry);

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex h-[72px] items-center justify-between gap-4 px-5 md:px-8 xl:h-[84px] xl:px-12">
      <a
        href={typeof window !== 'undefined' ? window.location.pathname : '/'}
        aria-label="ApexDrive showroom home"
        className="focus-ring pointer-events-auto flex items-center gap-2.5 rounded-lg"
      >
        <ApexMark className="h-[26px] w-[26px] xl:h-7 xl:w-7" />
        <span className="flex items-baseline gap-2">
          <span className="text-[15px] font-extrabold tracking-[0.3em] text-[color:var(--ink)]">APEX</span>
          <span className="hidden font-mono text-[0.5625rem] font-medium tracking-[0.24em] text-[color:var(--ink-3)] xs:inline">
            / DRIVE
          </span>
        </span>
      </a>

      <div className="glass-chip pointer-events-auto hidden h-8 items-center gap-2.5 rounded-full px-4 md:flex">
        <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
        <span className="font-mono text-[0.5625rem] font-medium uppercase tracking-[0.2em] text-[color:var(--ink-2)]">
          Live 3D studio
        </span>
        <span className="h-3 w-px bg-[var(--line-strong)]" />
        <span className="font-mono text-[0.5625rem] font-medium uppercase tracking-[0.18em] text-[color:var(--ink-3)]">
          APX·01 · Apex GT Coupé
        </span>
      </div>

      <button
        type="button"
        onClick={() => openInquiry('quote')}
        className="glass-chip focus-ring pointer-events-auto inline-flex h-10 items-center gap-1.5 rounded-full pl-4 pr-3.5 text-[12px] font-semibold text-[color:var(--ink)] transition-colors duration-300 hover:bg-[var(--glass-hover)]"
      >
        Enquire
        <ArrowUpRight size={15} strokeWidth={2} />
      </button>
    </header>
  );
}
