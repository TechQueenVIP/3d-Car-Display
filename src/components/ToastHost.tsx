import { AnimatePresence, motion } from 'framer-motion';
import { useConfigurator } from '../store/useConfigurator';
import { usePrefersReducedMotion } from '../lib/media';

export function ToastHost() {
  const toast = useConfigurator((state) => state.toast);
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(190px+env(safe-area-inset-bottom,0px))] z-[70] flex justify-center px-4 xl:bottom-[166px]">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="glass-panel flex items-center gap-2 rounded-full px-4 py-2.5 text-[11.5px] font-semibold text-[color:var(--ink)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
