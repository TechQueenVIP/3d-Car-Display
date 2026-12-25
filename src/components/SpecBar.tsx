import { Fragment } from 'react';
import { SPECS } from '../data/vehicle';

export function SpecBar() {
  return (
    <section
      aria-label="Performance specifications"
      className="pointer-events-none absolute bottom-0 left-0 right-[364px] z-20 hidden h-[86px] items-center gap-6 border-t border-[var(--line)] bg-[var(--spec-bg)] px-8 backdrop-blur-2xl xl:flex 2xl:right-[392px] 2xl:gap-7 2xl:px-12"
    >
      {SPECS.map((spec, index) => (
        <Fragment key={spec.label}>
          {index > 0 && <span className="h-9 w-px bg-[var(--line)]" aria-hidden="true" />}
          <div className="flex shrink-0 flex-col gap-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-[2rem] leading-none tracking-[-0.01em] text-[color:var(--ink)] 2xl:text-[2.15rem]">
                {spec.value}
              </span>
              <span className="font-mono text-[0.6rem] font-medium uppercase tracking-[0.12em] text-[color:var(--ink-3)]">
                {spec.unit}
              </span>
            </div>
            <span className="mono-label text-[0.55rem]">{spec.label}</span>
          </div>
        </Fragment>
      ))}

      <div className="ml-auto hidden max-w-[178px] text-right font-mono text-[0.54rem] leading-[1.75] tracking-[0.04em] text-[color:var(--ink-3)] 2xl:block">
        2026 Apex GT Coupé
        <br />
        Base mesh · vicent091036 · CC BY 4.0
      </div>
    </section>
  );
}
