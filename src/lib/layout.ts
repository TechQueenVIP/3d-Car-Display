import { MathUtils, Vector3 } from 'three';
import type { CameraPreset } from '../data/vehicle';

export const DESKTOP_MIN_WIDTH = 1280;

export function getStageOffset(width: number): number {
  if (width >= 1536) return 0.95;
  if (width >= DESKTOP_MIN_WIDTH) return 0.55;
  return 0;
}

export function getPanelReserve(width: number): number {
  if (width >= 1536) return 392;
  if (width >= DESKTOP_MIN_WIDTH) return 364;
  return 0;
}

export function getCameraFov(width: number): number {
  if (width < 768) return 36;
  if (width < DESKTOP_MIN_WIDTH) return 32;
  return 28;
}

export function getMaxCameraDistance(width: number): number {
  return width < 768 ? 24 : width < DESKTOP_MIN_WIDTH ? 20 : 17;
}

interface FitFractions {
  desktop: number;
  tablet: number;
  mobile: number;
}

interface PoseDefinition {
  azimuth: number;
  elevation: number;
  target: [number, number, number];
  /** Approximate projected width of the car in metres, used to derive camera distance from the viewport aspect. */
  world?: number;
  /** Target share of the viewport width the car should fill. */
  fit?: FitFractions;
  fixedDistance?: number;
}

// Azimuth 0° looks at the rear (+Z), 180° at the nose (−Z), 90° at the right flank (+X).
export const CAMERA_POSES: Record<CameraPreset, PoseDefinition> = {
  hero: {
    azimuth: 141,
    elevation: 11,
    target: [0, 0.55, 0.06],
    world: 4.35,
    fit: { desktop: 0.46, tablet: 0.6, mobile: 0.78 },
  },
  front: {
    azimuth: 180,
    elevation: 7,
    target: [0, 0.55, 0.04],
    world: 2.15,
    fit: { desktop: 0.3, tablet: 0.5, mobile: 0.62 },
  },
  side: {
    azimuth: 90,
    elevation: 6,
    target: [0, 0.54, 0.1],
    world: 4.55,
    fit: { desktop: 0.55, tablet: 0.78, mobile: 0.84 },
  },
  rear: {
    azimuth: 24,
    elevation: 10,
    target: [0, 0.58, 0.1],
    world: 4.35,
    fit: { desktop: 0.52, tablet: 0.76, mobile: 0.82 },
  },
  wheel: {
    azimuth: 143,
    elevation: 6,
    target: [0.76, 0.42, -1.14],
    fixedDistance: 3.55,
  },
};

export function getCameraPose(preset: CameraPreset, stageX: number, width: number, height: number) {
  const pose = CAMERA_POSES[preset];
  const fov = getCameraFov(width);
  const aspect = width / Math.max(height, 1);
  const fraction =
    width < 768 ? pose.fit?.mobile : width < DESKTOP_MIN_WIDTH ? pose.fit?.tablet : pose.fit?.desktop;
  const framed =
    pose.world && fraction
      ? pose.world / (fraction * 2 * Math.tan(MathUtils.degToRad(fov / 2)) * aspect)
      : 12;
  const distance = pose.fixedDistance ?? framed;
  const azimuth = MathUtils.degToRad(pose.azimuth);
  const elevation = MathUtils.degToRad(pose.elevation);
  const target = new Vector3(stageX + pose.target[0], pose.target[1], pose.target[2]);
  const position = new Vector3(
    target.x + distance * Math.cos(elevation) * Math.sin(azimuth),
    target.y + distance * Math.sin(elevation),
    target.z + distance * Math.cos(elevation) * Math.cos(azimuth),
  );
  return { position, target };
}

export const INITIAL_CAMERA = { position: [7.9, 3.2, -8.4] as [number, number, number], fov: 28 };
