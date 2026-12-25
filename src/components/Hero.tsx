import { ArrowRight, CalendarDays } from 'lucide-react';
import { PANEL_COPY, VEHICLE } from '../data/vehicle';
import { useConfigurator } from '../store/useConfigurator';
import { cn } from '../lib/cn';

export function Hero() {
  const beginConfiguring = useConfigurator((state) => state.beginConfiguring);
  const openInquiry = useConfigurator((state) => state.openInquiry);
  const active = useConfigurator((state) => state.cameraPreset === 'hero');

  return (
    <section
      inert={!active}
      aria-hidden={!active}
      className={cn(
        'pointer-events-none absolute left-5 right-5 top-[88px] z-20 transition-[opacity,transform] duration-500 ease-out md:left-8 md:right-auto md:max-w-[30rem] xl:left-12 xl:top-[17.5vh] xl:max-w-[34rem] 2xl:left-14',
        active ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0',
      )}
    >
      <p className="eyebrow flex items-center gap-3 text-[color:var(--ink-2)]">
        <span className="h-[5px] w-[5px] rounded-full bg-[var(--accent)]" />
        {VEHICLE.edition}
      </p>

      <h1 className="hero-title mt-3.5 text-[color:var(--ink)] xl:mt-5">
        Apex <em className="text-[color:var(--accent)]">GT</em>
      </h1>

      <p className="mt-4 max-w-[19rem] text-[0.8125rem] font-medium leading-relaxed text-[color:var(--ink-2)] sm:hidden">
        Mid-engined. Hand-finished. Unreasonably composed.
      </p>
      <p className="mt-5 hidden max-w-[22rem] text-[0.9rem] leading-[1.7] text-[color:var(--ink-2)] sm:block xl:mt-6 xl:text-[0.95rem]">
        {PANEL_COPY.lede}
      </p>

      <div className="mt-5 flex items-center gap-2.5 xl:mt-8">
        <button
          type="button"
          onClick={beginConfiguring}
          className="btn-primary focus-ring pointer-events-auto group h-[48px] px-5 text-[12.5px] xl:h-[50px] xl:px-6 xl:text-[13px]"
        >
          Configure your GT
          <ArrowRight
            size={16}
            strokeWidth={2.2}
            className="transition-transform duration-300 group-hover:translate-x-0.5"
          />
        </button>
        <button
          type="button"
          onClick={() => openInquiry('test-drive')}
          className="btn-ghost focus-ring pointer-events-auto hidden h-[50px] px-5 text-[12.5px] sm:inline-flex"
        >
          <CalendarDays size={15} strokeWidth={2} />
          Book a test drive
        </button>
        <button
          type="button"
          onClick={() => openInquiry('test-drive')}
          aria-label="Book a test drive"
          title="Book a test drive"
          className="btn-ghost focus-ring pointer-events-auto flex h-[48px] w-[48px] shrink-0 px-0 sm:hidden"
        >
          <CalendarDays size={17} strokeWidth={2} />
        </button>
      </div>
    </section>
  );
}
