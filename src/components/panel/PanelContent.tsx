import type { CSSProperties } from 'react';
import { ArrowUpRight, Check, Copy, MoonStar, Sun } from 'lucide-react';
import {
  formatDelta,
  formatPrice,
  PAINTS,
  WHEELS,
  type LightingMode,
  type PaintFinish,
  type WheelOption,
} from '../../data/vehicle';
import { useBuild, useConfigurator } from '../../store/useConfigurator';
import { copyText } from '../../lib/clipboard';
import { cn } from '../../lib/cn';
import { WheelGlyph } from './WheelGlyph';

function SectionLabel({
  label,
  value,
  valueMono = false,
}: {
  label: string;
  value: string;
  valueMono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="mono-label">{label}</span>
      <span className={cn('truncate text-[11px] font-semibold text-[color:var(--ink)]', valueMono && 'font-mono text-[9.5px] font-medium tracking-[0.08em] text-[color:var(--ink-2)]')}>
        {value}
      </span>
    </div>
  );
}

function PaintSwatch({ paint }: { paint: PaintFinish }) {
  const selected = useConfigurator((state) => state.paintId === paint.id);
  const setPaint = useConfigurator((state) => state.setPaint);
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={`${paint.label} paint, ${formatDelta(paint.priceDelta)}`}
      title={`${paint.label} · ${formatDelta(paint.priceDelta)}`}
      onClick={() => setPaint(paint.id)}
      className="swatch-button focus-ring rounded-full"
    >
      <span
        className="swatch"
        data-matte={paint.id === 'matte-slate'}
        style={{ '--swatch-color': paint.hex } as CSSProperties}
      />
    </button>
  );
}

function WheelCard({ wheel }: { wheel: WheelOption }) {
  const selected = useConfigurator((state) => state.wheelId === wheel.id);
  const setWheel = useConfigurator((state) => state.setWheel);
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={`${wheel.shortLabel}, ${formatDelta(wheel.priceDelta)}`}
      onClick={() => setWheel(wheel.id)}
      className={cn(
        'focus-ring group relative rounded-[18px] border p-2.5 text-left transition-all duration-300',
        selected
          ? 'border-[var(--accent)] bg-[var(--chip-strong)] shadow-[inset_0_0_0_1px_var(--accent)]'
          : 'border-[var(--line)] bg-[var(--chip)] hover:border-[var(--line-strong)] hover:bg-[var(--glass-hover)]',
      )}
    >
      <div className="flex items-start justify-between">
        <WheelGlyph
          type={wheel.id === 'forged-20' ? 'aero' : 'sport'}
          active={selected}
          className={cn(
            'h-[56px] w-[56px] transition-colors duration-300',
            selected ? 'text-[color:var(--ink)]' : 'text-[color:var(--ink-2)] group-hover:text-[color:var(--ink)]',
          )}
        />
        <span
          className={cn(
            'flex h-[18px] w-[18px] items-center justify-center rounded-full border transition-all duration-300',
            selected
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[color:var(--on-accent)]'
              : 'border-[var(--line-strong)] text-transparent',
          )}
        >
          <Check size={11} strokeWidth={3.2} />
        </span>
      </div>
      <p className="mt-2 text-[11.5px] font-bold leading-tight tracking-[-0.005em] text-[color:var(--ink)]">
        {wheel.label}
      </p>
      <p className="mt-1 font-mono text-[0.54rem] tracking-[0.06em] text-[color:var(--ink-3)]">
        {wheel.detail.split(' · ')[0]} · {formatDelta(wheel.priceDelta)}
      </p>
    </button>
  );
}

function LightingToggle() {
  const lighting = useConfigurator((state) => state.lighting);
  const setLighting = useConfigurator((state) => state.setLighting);
  const options: Array<{ id: LightingMode; label: string; icon: typeof MoonStar }> = [
    { id: 'dark-studio', label: 'Dark studio', icon: MoonStar },
    { id: 'daylight', label: 'Daylight', icon: Sun },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Studio lighting"
      className="grid grid-cols-2 gap-1 rounded-full border border-[var(--line)] bg-[var(--chip)] p-1"
    >
      {options.map((option) => {
        const active = lighting === option.id;
        const Icon = option.icon;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setLighting(option.id)}
            className={cn(
              'focus-ring flex h-[36px] items-center justify-center gap-2 rounded-full text-[11px] font-semibold transition-all duration-300',
              active
                ? 'bg-[var(--ink)] text-[color:var(--bg)] shadow-[0_6px_18px_-8px_rgba(0,0,0,.5)]'
                : 'text-[color:var(--ink-2)] hover:text-[color:var(--ink)]',
            )}
          >
            <Icon size={13} strokeWidth={2} />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function PanelContent() {
  const build = useBuild();
  const lighting = useConfigurator((state) => state.lighting);
  const openInquiry = useConfigurator((state) => state.openInquiry);
  const showToast = useConfigurator((state) => state.showToast);

  const handleCopyCode = async () => {
    const ok = await copyText(build.buildCode);
    showToast(ok ? `Build code ${build.buildCode} copied` : `Copy failed — build code is ${build.buildCode}`);
  };

  return (
    <div className="flex flex-col">
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="mono-label">Configure</p>
          <h2 className="panel-title mt-1.5">Build your GT</h2>
        </div>
        <button
          type="button"
          onClick={handleCopyCode}
          aria-label={`Copy build code ${build.buildCode}`}
          title="Copy build code"
          className="glass-chip focus-ring inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 font-mono text-[9.5px] font-medium tracking-[0.1em] text-[color:var(--ink-2)] transition-colors hover:text-[color:var(--ink)]"
        >
          {build.buildCode}
          <Copy size={11} />
        </button>
      </header>

      <div className="mt-4">
        <SectionLabel label="Exterior finish" value={`${build.paint.label} · ${formatDelta(build.paint.priceDelta)}`} />
        <div role="radiogroup" aria-label="Paint finish" className="mt-3.5 flex items-center justify-between gap-2">
          {PAINTS.map((paint) => (
            <PaintSwatch key={paint.id} paint={paint} />
          ))}
        </div>
      </div>

      <div className="mt-4">
        <SectionLabel label="Wheels" value={`${build.wheel.label} · ${formatDelta(build.wheel.priceDelta)}`} />
        <div role="radiogroup" aria-label="Wheel style" className="mt-2.5 grid grid-cols-2 gap-2.5">
          {WHEELS.map((wheel) => (
            <WheelCard key={wheel.id} wheel={wheel} />
          ))}
        </div>
      </div>

      <div className="mt-4">
        <SectionLabel
          label="Studio lighting"
          value={lighting === 'dark-studio' ? 'Dark studio' : 'Daylight'}
        />
        <div className="mt-2.5">
          <LightingToggle />
        </div>
      </div>

      <div className="mt-4 border-t border-[var(--line)] pt-3.5">
        <dl className="space-y-1 font-mono text-[0.6rem] tracking-[0.03em]">
          <div className="flex items-center justify-between text-[color:var(--ink-2)]">
            <dt>Apex GT Coupé · base</dt>
            <dd>{formatPrice(build.basePrice)}</dd>
          </div>
          <div className="flex items-center justify-between text-[color:var(--ink-2)]">
            <dt>{build.paint.label} paint</dt>
            <dd>{formatDelta(build.paint.priceDelta)}</dd>
          </div>
          <div className="flex items-center justify-between text-[color:var(--ink-2)]">
            <dt>{build.wheel.label}</dt>
            <dd>{formatDelta(build.wheel.priceDelta)}</dd>
          </div>
        </dl>

        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <p className="mono-label">Est. total</p>
            <p className="mt-1 font-display text-[2rem] leading-none tracking-[-0.015em] text-[color:var(--ink)]">
              {formatPrice(build.totalPrice)}
            </p>
          </div>
          <p className="pb-0.5 text-right font-mono text-[0.52rem] leading-relaxed tracking-[0.06em] text-[color:var(--ink-3)]">
            Excl. taxes &amp; registration
            <br />
            USD · 2026 MY
          </p>
        </div>

        <div className="mt-3.5 grid grid-cols-[1.15fr_1fr] gap-2">
          <button
            type="button"
            onClick={() => openInquiry('test-drive')}
            className="btn-primary btn-compact focus-ring"
          >
            Book test drive
            <ArrowUpRight size={15} />
          </button>
          <button
            type="button"
            onClick={() => openInquiry('quote')}
            className="btn-ghost btn-compact focus-ring"
          >
            Request quote
          </button>
        </div>
      </div>
    </div>
  );
}
