import { useMemo } from 'react';
import { create } from 'zustand';
import {
  CAMERA_PRESETS,
  DEFAULT_PAINT_ID,
  DEFAULT_WHEEL_ID,
  getPaint,
  getWheel,
  PAINTS,
  VEHICLE,
  WHEELS,
  type CameraPreset,
  type InquiryIntent,
  type LightingMode,
} from '../data/vehicle';

interface ConfiguratorState {
  paintId: string;
  wheelId: string;
  lighting: LightingMode;
  cameraPreset: CameraPreset;
  cameraRequest: number;
  autoRotate: boolean;
  sceneReady: boolean;
  sheetOpen: boolean;
  inquiryOpen: boolean;
  inquiryIntent: InquiryIntent;
  configurePulse: number;
  toast: string | null;
  setPaint: (id: string) => void;
  setWheel: (id: string) => void;
  setLighting: (mode: LightingMode) => void;
  setCameraPreset: (preset: CameraPreset, options?: { autoRotate?: boolean }) => void;
  setAutoRotate: (value: boolean) => void;
  setSceneReady: (ready: boolean) => void;
  setSheetOpen: (open: boolean) => void;
  openInquiry: (intent: InquiryIntent) => void;
  closeInquiry: () => void;
  setInquiryIntent: (intent: InquiryIntent) => void;
  beginConfiguring: () => void;
  showToast: (message: string) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

function readInitialConfig() {
  const params = new URLSearchParams(window.location.search);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paint = params.get('paint');
  const wheels = params.get('wheels');
  const light = params.get('light');
  const view = params.get('view');
  const cameraPreset =
    view && (CAMERA_PRESETS as string[]).includes(view) ? (view as CameraPreset) : 'hero';

  return {
    paintId: paint && PAINTS.some((item) => item.id === paint) ? paint : DEFAULT_PAINT_ID,
    wheelId: wheels && WHEELS.some((item) => item.id === wheels) ? wheels : DEFAULT_WHEEL_ID,
    lighting: (light === 'daylight' || light === 'dark-studio' ? light : 'dark-studio') as LightingMode,
    cameraPreset,
    autoRotate: !reduced && cameraPreset === 'hero',
  };
}

export const useConfigurator = create<ConfiguratorState>((set) => ({
  ...readInitialConfig(),
  cameraRequest: 0,
  sceneReady: false,
  sheetOpen: false,
  inquiryOpen: false,
  inquiryIntent: 'test-drive',
  configurePulse: 0,
  toast: null,
  setPaint: (id) => set({ paintId: id }),
  setWheel: (id) => set({ wheelId: id }),
  setLighting: (mode) => set({ lighting: mode }),
  setCameraPreset: (preset, options) =>
    set((state) => ({
      cameraPreset: preset,
      cameraRequest: state.cameraRequest + 1,
      autoRotate: options?.autoRotate ?? (preset === 'hero' ? state.autoRotate : false),
    })),
  setAutoRotate: (value) => set({ autoRotate: value }),
  setSceneReady: (ready) => set({ sceneReady: ready }),
  setSheetOpen: (open) => set({ sheetOpen: open }),
  openInquiry: (intent) => set({ inquiryOpen: true, inquiryIntent: intent }),
  closeInquiry: () => set({ inquiryOpen: false }),
  setInquiryIntent: (intent) => set({ inquiryIntent: intent }),
  beginConfiguring: () =>
    set((state) => ({
      configurePulse: state.configurePulse + 1,
      sheetOpen: true,
      cameraPreset: state.cameraPreset === 'wheel' ? 'hero' : state.cameraPreset,
      cameraRequest: state.cameraPreset === 'wheel' ? state.cameraRequest + 1 : state.cameraRequest,
    })),
  showToast: (message) => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toast: message });
    toastTimer = setTimeout(() => set({ toast: null }), 2600);
  },
}));

export interface BuildSummary {
  vehicleId: string;
  name: string;
  basePrice: number;
  paint: ReturnType<typeof getPaint>;
  wheel: ReturnType<typeof getWheel>;
  lighting: LightingMode;
  totalPrice: number;
  buildCode: string;
}

export function selectBuild(state: Pick<ConfiguratorState, 'paintId' | 'wheelId' | 'lighting'>): BuildSummary {
  const paint = getPaint(state.paintId);
  const wheel = getWheel(state.wheelId);
  return {
    vehicleId: VEHICLE.id,
    name: VEHICLE.name,
    basePrice: VEHICLE.basePrice,
    paint,
    wheel,
    lighting: state.lighting,
    totalPrice: VEHICLE.basePrice + paint.priceDelta + wheel.priceDelta,
    buildCode: `APX-${paint.code}-${wheel.code}`,
  };
}

export function useBuild(): BuildSummary {
  const paintId = useConfigurator((state) => state.paintId);
  const wheelId = useConfigurator((state) => state.wheelId);
  const lighting = useConfigurator((state) => state.lighting);
  return useMemo(() => selectBuild({ paintId, wheelId, lighting }), [paintId, wheelId, lighting]);
}

export function buildPayload(build: BuildSummary) {
  return {
    vehicle_id: build.vehicleId,
    name: build.name,
    base_price: build.basePrice,
    selected_options: {
      paint: {
        id: build.paint.id,
        label: build.paint.label,
        hex: build.paint.hex,
        price_delta: build.paint.priceDelta,
      },
      wheels: {
        id: build.wheel.id,
        label: build.wheel.shortLabel,
        price_delta: build.wheel.priceDelta,
      },
      lighting: build.lighting,
    },
    total_price: build.totalPrice,
    build_code: build.buildCode,
  };
}
