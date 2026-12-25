export type LightingMode = 'dark-studio' | 'daylight';
export type CameraPreset = 'hero' | 'front' | 'side' | 'rear' | 'wheel';
export const CAMERA_PRESETS: CameraPreset[] = ['hero', 'front', 'side', 'rear', 'wheel'];
export type InquiryIntent = 'test-drive' | 'quote';

export interface PaintFinish {
  id: string;
  label: string;
  code: string;
  hex: string;
  priceDelta: number;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  note: string;
}

export interface WheelOption {
  id: string;
  label: string;
  shortLabel: string;
  code: string;
  priceDelta: number;
  detail: string;
}

export interface SpecItem {
  label: string;
  value: string;
  unit: string;
}

export const VEHICLE = {
  id: 'apex-gt-2026',
  name: 'Apex GT Coupé',
  edition: '2026 · Limited series',
  basePrice: 68_500,
} as const;

export const PAINTS: PaintFinish[] = [
  {
    id: 'metallic-black',
    label: 'Metallic Black',
    code: 'MB',
    hex: '#0C0E12',
    priceDelta: 0,
    metalness: 0.9,
    roughness: 0.25,
    clearcoat: 1,
    clearcoatRoughness: 0.035,
    note: 'Included',
  },
  {
    id: 'pearl-white',
    label: 'Pearl White',
    code: 'PW',
    hex: '#EBE7DE',
    priceDelta: 900,
    metalness: 0.28,
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    note: 'Tri-coat pearl',
  },
  {
    id: 'racing-red',
    label: 'Racing Red',
    code: 'RR',
    hex: '#C2121E',
    priceDelta: 1450,
    metalness: 0.56,
    roughness: 0.25,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    note: 'Six-layer rosso',
  },
  {
    id: 'matte-slate',
    label: 'Matte Slate',
    code: 'MS',
    hex: '#2E3440',
    priceDelta: 1200,
    metalness: 0.4,
    roughness: 0.58,
    clearcoat: 0.16,
    clearcoatRoughness: 0.55,
    note: 'Satin clear wrap',
  },
  {
    id: 'deep-blue',
    label: 'Deep Blue',
    code: 'DB',
    hex: '#0F2C61',
    priceDelta: 1650,
    metalness: 0.82,
    roughness: 0.24,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    note: 'Metallic abyss',
  },
  {
    id: 'liquid-titanium',
    label: 'Liquid Titanium',
    code: 'LT',
    hex: '#8A9099',
    priceDelta: 1900,
    metalness: 0.95,
    roughness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    note: 'Liquid metal',
  },
];

export const WHEELS: WheelOption[] = [
  {
    id: 'sport-19',
    label: 'Sport Multi-Spoke',
    shortLabel: '19" Sport Multi-Spoke',
    code: 'S19',
    priceDelta: 0,
    detail: '19 in · Forged ten-spoke · Bright silver',
  },
  {
    id: 'forged-20',
    label: '20" Forged Aero',
    shortLabel: '20" Forged Aero',
    code: 'F20',
    priceDelta: 2400,
    detail: '20 in · Directional turbine · Satin graphite',
  },
];

export const DEFAULT_PAINT_ID = 'matte-slate';
export const DEFAULT_WHEEL_ID = 'forged-20';

export const SPECS: SpecItem[] = [
  { label: '0–100 km/h', value: '3.0', unit: 's' },
  { label: 'Power', value: '661', unit: 'hp' },
  { label: 'Drivetrain', value: 'RWD', unit: 'mid-engine' },
  { label: 'Top speed', value: '325', unit: 'km/h' },
];

export const PANEL_COPY = {
  kicker: 'Mid-engine grand tourer',
  lede: 'Four point five litres of naturally aspirated restraint. Hand-finished, track-honed, and composed enough for the long way home.',
};

export function getPaint(id: string): PaintFinish {
  return PAINTS.find((paint) => paint.id === id) ?? PAINTS[0];
}

export function getWheel(id: string): WheelOption {
  return WHEELS.find((wheel) => wheel.id === id) ?? WHEELS[0];
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDelta(value: number): string {
  if (value === 0) return 'Included';
  return `+${formatPrice(value)}`;
}
