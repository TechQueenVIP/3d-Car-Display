import { RotateCw } from 'lucide-react';
import type { CameraPreset } from '../data/vehicle';
import { useIsDesktop, usePrefersReducedMotion } from '../lib/media';
import { cn } from '../lib/cn';
import { useConfigurator } from '../store/useConfigurator';

const PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'hero', label: 'Hero' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'rear', label: 'Rear' },
  { id: 'wheel', label: 'Wheel' },
];

export function CameraRail() {
  const preset = useConfigurator((state) => state.cameraPreset);
  const autoRotate = useConfigurator((state) => state.autoRotate);
  const sheetOpen = useConfigurator((state) => state.sheetOpen);
  const setCameraPreset = useConfigurator((state) => state.setCameraPreset);
  const setAutoRotate = useConfigurator((state) => state.setAutoRotate);
  const isDesktop = useIsDesktop();
  const reducedMotion = usePrefersReducedMotion();
  const hiddenOnMobile = !isDesktop && sheetOpen;

  return (
    <div
      role="group"
      aria-label="Camera views"
      style={isDesktop ? undefined : { bottom: 'calc(140px + env(safe-area-inset-bottom, 0px))' }}
      className={cn(
        'absolute left-1/2 z-30 -translate-x-1/2 transition-[opacity,transform] duration-300 xl:bottom-[102px] xl:left-[54%] 2xl:left-[57%]',
        hiddenOnMobile ? 'pointer-events-none translate-y-2 opacity-0' : 'opacity-100',
      )}
    >
      <div className="camera-rail flex items-center gap-0.5 rounded-full p-1">
        {PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={preset === item.id}
            onClick={() => setCameraPreset(item.id, { autoRotate: item.id === 'hero' && !reducedMotion })}
            className="camera-tab focus-ring"
          >
            {item.label}
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-[var(--line-strong)]" aria-hidden="true" />
        <button
          type="button"
          aria-label={autoRotate && !reducedMotion ? 'Pause auto-rotate' : 'Start auto-rotate'}
          aria-pressed={autoRotate && !reducedMotion}
          title={autoRotate && !reducedMotion ? 'Pause auto-rotate' : 'Auto-rotate'}
          onClick={() => setAutoRotate(!(autoRotate && !reducedMotion))}
          className="focus-ring flex h-[34px] w-[34px] items-center justify-center rounded-full text-[color:var(--ink-2)] transition-colors hover:bg-[var(--glass-hover)] hover:text-[color:var(--ink)]"
        >
          <RotateCw size={13} strokeWidth={2.1} className={cn(autoRotate && !reducedMotion && 'spin-slow')} />
        </button>
      </div>
    </div>
  );
}
