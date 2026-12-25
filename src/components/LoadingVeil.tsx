import { AnimatePresence, motion } from 'framer-motion';
import { useProgress } from '@react-three/drei';
import { useConfigurator } from '../store/useConfigurator';
import { usePrefersReducedMotion } from '../lib/media';

export function LoadingVeil() {
  const sceneReady = useConfigurator((state) => state.sceneReady);
  const reducedMotion = usePrefersReducedMotion();
  const { progress, loaded, total } = useProgress();
  const percent = loaded > 0 && loaded >= total ? 100 : Math.max(6, Math.min(99, Math.round(progress)));

  return (
    <AnimatePresence>
      {!sceneReady && (
        <motion.div
          key="loading-veil"
          className="pointer-events-none absolute left-1/2 top-[52%] z-30 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 xl:left-[57%] xl:top-[55%]"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 6, transition: { duration: reducedMotion ? 0 : 0.35 } }}
          transition={{ duration: reducedMotion ? 0 : 0.4, delay: reducedMotion ? 0 : 0.15 }}
        >
          <div className="glass-panel flex items-center gap-3.5 rounded-full py-2.5 pl-4 pr-4">
            <span
              className="h-[18px] w-[18px] shrink-0 animate-spin rounded-full border-2 border-[var(--line-strong)] border-t-[var(--accent)]"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="font-mono text-[0.5625rem] font-medium uppercase tracking-[0.18em] text-[color:var(--ink-2)]">
                Preparing your 3D studio
              </p>
              <p className="mt-0.5 font-mono text-[0.5rem] uppercase tracking-[0.12em] text-[color:var(--ink-3)]">
                {percent}% · Streaming compressed model
              </p>
            </div>
            <div className="ml-2 hidden h-1 w-16 overflow-hidden rounded-full bg-[var(--chip-strong)] xs:block">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-300 ease-out"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
