import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronUp } from 'lucide-react';
import { formatPrice, SPECS } from '../data/vehicle';
import { useIsDesktop, usePrefersReducedMotion } from '../lib/media';
import { cn } from '../lib/cn';
import { useBuild, useConfigurator } from '../store/useConfigurator';
import { PanelContent } from './panel/PanelContent';

function MobileSpecs() {
  return (
    <div
      aria-label="Performance specifications"
      className="mb-4 grid grid-cols-4 gap-2 rounded-2xl border border-[var(--line)] bg-[var(--chip)] px-3 py-2.5"
    >
      {SPECS.map((spec) => (
        <div key={spec.label} className="min-w-0">
          <div className="flex items-baseline gap-1">
            <span className="font-display text-[1.35rem] leading-none text-[color:var(--ink)]">{spec.value}</span>
            <span className="truncate font-mono text-[0.5rem] uppercase tracking-[0.08em] text-[color:var(--ink-3)]">
              {spec.unit}
            </span>
          </div>
          <p className="mt-1 truncate font-mono text-[0.5rem] uppercase tracking-[0.1em] text-[color:var(--ink-3)]">
            {spec.label}
          </p>
        </div>
      ))}
    </div>
  );
}

function DesktopPanel() {
  const pulse = useConfigurator((state) => state.configurePulse);
  const reducedMotion = usePrefersReducedMotion();
  const [flash, setFlash] = useState(false);
  const lastPulse = useRef(pulse);

  useEffect(() => {
    if (pulse === lastPulse.current) return;
    lastPulse.current = pulse;
    setFlash(true);
    const timer = window.setTimeout(() => setFlash(false), 1100);
    return () => window.clearTimeout(timer);
  }, [pulse]);

  return (
    <motion.aside
      aria-label="Build your Apex GT"
      initial={reducedMotion ? false : { opacity: 0, x: 26 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.7, ease: [0.22, 1, 0.36, 1], delay: reducedMotion ? 0 : 0.1 }}
      className={cn(
        'glass-panel absolute right-5 top-[88px] z-30 flex max-h-[calc(100dvh-104px)] w-[344px] flex-col overflow-hidden rounded-[28px] transition-[outline-color] duration-500 2xl:right-6 2xl:top-[90px] 2xl:w-[368px]',
        flash ? 'outline-2 outline-offset-2 outline-[var(--accent)]' : 'outline-0 outline-offset-2 outline-transparent',
      )}
    >
      <div className="panel-scroll overflow-y-auto px-5 py-[18px] 2xl:px-6 2xl:py-5">
        <PanelContent />
      </div>
    </motion.aside>
  );
}

function MobileSheet() {
  const build = useBuild();
  const sheetOpen = useConfigurator((state) => state.sheetOpen);
  const setSheetOpen = useConfigurator((state) => state.setSheetOpen);
  const openInquiry = useConfigurator((state) => state.openInquiry);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!sheetOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sheetOpen, setSheetOpen]);

  return (
    <>
      <AnimatePresence>
        {sheetOpen && (
          <motion.button
            key="sheet-scrim"
            type="button"
            aria-label="Close configurator"
            tabIndex={-1}
            onClick={() => setSheetOpen(false)}
            className="fixed inset-0 z-[34] cursor-default xl:hidden"
            style={{ background: 'var(--scrim)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.35 }}
          />
        )}
      </AnimatePresence>

      <motion.section
        aria-label="Build your Apex GT"
        className="glass-panel fixed inset-x-0 bottom-0 z-40 mx-auto flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[30px] md:max-w-[560px] xl:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        initial={reducedMotion ? false : { y: '104%' }}
        animate={{ y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1], delay: reducedMotion ? 0 : 0.08 }}
      >
        <div className="shrink-0 px-5 pb-3 pt-2.5">
          <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-[var(--line-strong)]" aria-hidden="true" />
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="mono-label">
                Your build · <span className="text-[color:var(--ink-2)]">{build.buildCode}</span>
              </p>
              <p className="mt-1 truncate font-display text-[1.45rem] leading-tight tracking-[-0.01em] text-[color:var(--ink)]">
                {build.paint.label} <span className="text-[color:var(--ink-3)]">·</span> {build.wheel.label}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-display text-[1.55rem] leading-none tracking-[-0.01em] text-[color:var(--ink)]">
                {formatPrice(build.totalPrice)}
              </p>
              <p className="mono-label mt-1.5 text-[0.5rem]">Est. total</p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-[auto_1fr] gap-2">
            <button
              type="button"
              aria-expanded={sheetOpen}
              aria-controls="mobile-configurator-body"
              onClick={() => setSheetOpen(!sheetOpen)}
              className="btn-ghost btn-compact focus-ring"
            >
              {sheetOpen ? 'Close' : 'Customise'}
              <ChevronUp
                size={15}
                strokeWidth={2.2}
                className={cn('transition-transform duration-300', sheetOpen && 'rotate-180')}
              />
            </button>
            <button
              type="button"
              onClick={() => openInquiry('test-drive')}
              className="btn-primary btn-compact focus-ring"
            >
              Book test drive
              <ArrowUpRight size={15} strokeWidth={2.2} />
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {sheetOpen && (
            <motion.div
              key="sheet-body"
              id="mobile-configurator-body"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="min-h-0 overflow-hidden"
            >
              <div
                className="panel-scroll overflow-y-auto border-t border-[var(--line)] px-5 pb-6 pt-4"
                style={{ maxHeight: 'calc(88dvh - 136px - env(safe-area-inset-bottom, 0px))' }}
              >
                <MobileSpecs />
                <PanelContent />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </>
  );
}

export function ConfiguratorPanel() {
  const isDesktop = useIsDesktop();
  const setSheetOpen = useConfigurator((state) => state.setSheetOpen);

  useEffect(() => {
    if (isDesktop) setSheetOpen(false);
  }, [isDesktop, setSheetOpen]);

  return isDesktop ? <DesktopPanel /> : <MobileSheet />;
}
